# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "onnx", "onnxruntime", "pillow"]
# ///
"""The two photographs, four times as large, for skin.py. Real-ESRGAN's small general model, on the processor, in about fifteen seconds. Needs no torch: its file is read by an unpickler that can only build tensors.

  B=https://open-images-dataset.s3.amazonaws.com/test
  curl -O $B/a8130a2ce38c9953.jpg -O $B/9ec53eee52aed840.jpg
  curl -LO https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth
  uv run films/fivefold/enlarge.py realesr-general-x4v3.pth a8130a2ce38c9953.jpg@0,150,860,768=blue4.png 9ec53eee52aed840.jpg@190,10,870,670=white4.png
  uv run films/fivefold/skin.py blue4.png white4.png
"""
import sys, zipfile, pickle, collections, numpy as np, onnx, onnxruntime as ort
from onnx import helper as h, numpy_helper as nh, TensorProto as T
from PIL import Image
z = zipfile.ZipFile(sys.argv[1]); root = z.namelist()[0].split('/')[0]
class St: pass
def rebuild(storage, off, size, stride, *a):
    n = int(np.prod(size)) if size else 1
    return storage[off:off+n].reshape(size).copy()
class U(pickle.Unpickler):
    def find_class(self, m, n):
        if (m, n) == ('collections', 'OrderedDict'): return collections.OrderedDict
        if n in ('_rebuild_tensor_v2',): return rebuild
        if n == 'FloatStorage': return np.float32
        if n == 'HalfStorage': return np.float16
        raise pickle.UnpicklingError(f'refused {m}.{n}')
    def persistent_load(self, p):
        _, typ, key, _, _ = p
        return np.frombuffer(z.read(f'{root}/data/{key}'), dtype=typ)
sd = U(z.open(f'{root}/data.pkl')).load(); sd = sd.get('params', sd.get('params_ema', sd))
idx = sorted({int(k.split('.')[1]) for k in sd}); nodes, init = [], []; cur = 'x'
for i in idx:
    w = sd[f'body.{i}.weight'].astype(np.float32); out = f'b{i}'
    if w.ndim == 4:
        init += [nh.from_array(w, f'w{i}'), nh.from_array(sd[f'body.{i}.bias'].astype(np.float32), f'c{i}')]
        nodes.append(h.make_node('Conv', [cur, f'w{i}', f'c{i}'], [out], kernel_shape=[3,3], pads=[1,1,1,1]))
    else:
        init.append(nh.from_array(w.reshape(-1,1,1), f'w{i}')); nodes.append(h.make_node('PRelu', [cur, f'w{i}'], [out]))
    cur = out
nodes.append(h.make_node('DepthToSpace', [cur], ['d'], blocksize=4, mode='CRD'))
init.append(nh.from_array(np.array([1,1,4,4], np.float32), 's'))
nodes += [h.make_node('Resize', ['x','','s'], ['u'], mode='nearest', nearest_mode='floor', coordinate_transformation_mode='asymmetric'), h.make_node('Add', ['d','u'], ['y'])]
g = h.make_graph(nodes, 'sr', [h.make_tensor_value_info('x', T.FLOAT, [1,3,None,None])], [h.make_tensor_value_info('y', T.FLOAT, [1,3,None,None])], init)
m = h.make_model(g, opset_imports=[h.make_opsetid('', 13)]); m.ir_version = 8
o = ort.SessionOptions(); o.intra_op_num_threads = 4
s = ort.InferenceSession(m.SerializeToString(), o)
for a in sys.argv[2:]:
    src, dst = a.split('='); src, box = src.split('@')
    im = np.asarray(Image.open(src).convert('RGB').crop(tuple(map(int, box.split(','))))).astype(np.float32)/255
    H, W, _ = im.shape; P = 16; S = 256; out = np.zeros((H*4, W*4, 3), np.float32)
    pad = np.pad(im, ((P,P),(P,P),(0,0)), 'reflect')
    for y in range(0, H, S):
        for x in range(0, W, S):
            hh, ww = min(S, H-y), min(S, W-x)
            t = pad[y:y+hh+2*P, x:x+ww+2*P].transpose(2,0,1)[None]
            r = s.run(None, {'x': t})[0][0].transpose(1,2,0)
            out[y*4:(y+hh)*4, x*4:(x+ww)*4] = r[P*4:(P+hh)*4, P*4:(P+ww)*4]
    Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8)).save(dst); print(dst, out.shape)
