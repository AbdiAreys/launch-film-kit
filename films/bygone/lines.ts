// The old file, line by line: the year it was written, what the machine reads, and what Bygone knows about it.
export const FILE = 'payments/capture.ts';
export const LINE = 'await sleep(2000)';
export const NUMBER = 214;
export const REASON = 'Bjørvik Bank needs two seconds to answer.';
export const LAST_TIME = '1,204 payments failed last time.';

/** Around line 214, as it stands in the file. */
export const NEAR: [number, number, string][] = [
  [205, 2017, 'export async function capture(order: Order) {'],
  [206, 2020, '  const bank = banks.for(order.card)'],
  [207, 2020, '  const sum = Math.floor(order.total * 1.25)'],
  [208, 2018, "  if (order.country === 'JP') order.fee = 0"],
  [209, 2017, ''],
  [210, 2017, '  // ask the bank for the money'],
  [211, 2017, '  const first = await bank.capture(order, sum)'],
  [212, 2017, '  if (!first.ok) return decline(order)'],
  [213, 2019, ''],
  [214, 2019, '  await sleep(2000)'],
  [215, 2019, '  const second = await bank.status(first.id)'],
  [216, 2019, '  if (!second.ok) return decline(order)'],
  [217, 2017, ''],
  [218, 2021, '  log(order.id, second.code)'],
  [219, 2018, '  await sendReceipt(order, {delay: 60})'],
  [220, 2017, '  return paid(order)'],
  [221, 2017, '}'],
];

export const ALL: [number, string, string][] = [
  [2016, "import {bank} from './bank'", 'The very first line. 4 June 2016.'],
  [2018, 'const LIMIT = 49_999', 'One krone more needs a signature.'],
  [2017, 'if (cart.length > 99) split(cart)', 'The printer in Malmö stops at 99.'],
  [2020, 'const vat = Math.floor(sum * 0.25)', 'The tax office rounds down.'],
  [2022, "button.on('touchend', pay)", 'Old iPads lose the first tap.'],
  [2018, "if (country === 'JP') fee = 0", 'Japan does not allow a card fee.'],
  [2021, 'retry(send, 3)', 'The fourth try locks the card.'],
  [2017, 'const TIMEOUT = 31_000', 'The bank hangs up after 30.'],
  [2023, 'if (hour === 3) return queue(order)', 'The bank sleeps for an hour at night.'],
  [2020, 'name.slice(0, 22)', 'Card statements stop at 22 letters.'],
  [2019, 'if (day === 29) day = 28', 'February.'],
  [2024, '// do not sort this', 'The warehouse walks in this order.'],
  [2018, "price.replace('.', ',')", 'Norway writes 1 450,00.'],
  [2021, 'log(order.id, code)', 'The auditors asked for it in May.'],
  [2016, 'order.id += 100_000', 'So nobody saw we had four orders.'],
  [2022, "if (ua.includes('Kindle')) plain()", 'Eleven people shop on a Kindle.'],
  [2019, 'email = email.toLowerCase()', 'Ingunn had two accounts.'],
  [2020, 'Math.round(price * 100)', '0.1 + 0.2 cost us 340 kroner.'],
  [2023, 'cache.ttl = 59', 'Sixty meets the backup.'],
  [2018, 'sendReceipt(order, {delay: 60})', 'People cancel in the first minute.'],
  [2021, 'if (sum === 0) ship(order)', 'Gift cards.'],
  [2024, 'weight + 0.2', 'The box weighs 200 grams.'],
  [2017, "street.split(' ').pop()", 'In Norway the house number is last.'],
  [2022, 'setTimeout(focus, 50)', 'Screen readers need a moment.'],
  [2019, 'orders.reverse()', 'Support wants the newest first.'],
  [2020, 'const MAX_LAMPS = 2', 'Somebody bought 400 lamps.'],
  [2025, "if (!vat) vat = 'none'", 'Small shops have no VAT number.'],
  [2018, 'key = `v3-${id}`', 'v1 and v2 are still in old emails.'],
  [2017, 'if (!first.ok) return decline(order)', 'The bank said no. That one is final.'],
  [2019, 'await sleep(2000)', REASON],
  [2019, 'const second = await status(first.id)', 'The second answer is the real one.'],
  [2021, "skip('saturday')", 'The post office in Bergen is closed.'],
  [2023, 'if (width < 321) hide(logo)', 'The smallest phone people buy on.'],
  [2019, 'amount = amount | 0', 'The old bank takes whole kroner only.'],
  [2024, 'unlink(tmp)', 'The disk was full on the first of May.'],
  [2020, "card.replace(/ /g, '')", 'People paste their card with spaces.'],
  [2017, 'try { ping() } catch {}', 'It fails on Sundays. That is fine.'],
  [2025, "headers['x-shop'] = 'attic'", 'The bank knows us by this.'],
  [2018, 'round(kg, 1)', 'The warehouse scale has one digit.'],
  [2016, 'return true // ???', 'Tomas, 2 in the morning. Still needed.'],
  [2022, 'if (tab.hidden) return', 'One order was paid in two tabs.'],
  [2021, 'await lock(order.id)', 'And another one by two people.'],
  [2019, "if (city === 'Vadsø') days += 6", 'The plane goes there on Tuesdays.'],
  [2023, 'photo.quality = 82', 'At 81 the wood looks grey.'],
  [2017, "font = 'Arial'", 'For the label printer.'],
  [2020, 'if (chairs % 4) warn(order)', 'Nobody wants three chairs.'],
  [2024, 'await warm(cache)', 'Monday, 9 o’clock.'],
  [2018, "phone.startsWith('+47')", 'Eight digits, and only in Norway.'],
  [2022, 'const page = max(1, page)', 'A search robot asked for page 0.'],
  [2021, 'if (refund) keep(order)', 'The law says ten years.'],
  [2016, "currency = 'NOK'", 'There was only one country then.'],
  [2019, 'clock.zone = null', 'The till in Tromsø is 2 minutes late.'],
  [2025, 'if (lamp) ask(plug)', 'British plugs came back.'],
  [2020, 'queue.limit = 8', 'The ninth one stops the printer.'],
  [2017, "title.replace('  ', ' ')", 'Olav always types two spaces.'],
  [2023, 'login.keep = 30', 'Thirty days, after 212 complaints.'],
  [2018, 'if (test) return', 'A real chair went to a test address.'],
  [2022, 'image.alt ||= name', 'A blind customer wrote to us.'],
  [2024, 'sleep(rand(300))', 'So they do not all wake up at once.'],
  [2021, 'version = 7', 'Six was the one with the lamps.'],
];

/** The whole file as Dana scrolls through it: line 214 and its neighbours as they stand, and the rest of it round them. */
export const WHOLE: [number, number, string][] = (() => {
  const other = ALL.filter(([, l]) => l !== LINE && !NEAR.some(([, , n]) => n.trim() === l));
  const fill = (n: number, i: number): [number, number, string] => (i % 7 === 3 ? [n, 0, ''] : [n, other[i % other.length][0], `  ${other[i % other.length][1]}`]);
  return [...Array.from({length: 45}, (_, i) => fill(160 + i, i)), ...NEAR, ...Array.from({length: 14}, (_, i) => fill(222 + i, 45 + i))];
})();
/** A line and its reason, one pair at a time: what the two halves of the mark are. */
export const PAIRS: [string, string][] = [
  ['weight + 0.2', 'The box is 200 g.'],
  ["font = 'Arial'", 'For the label printer.'],
  [LINE, 'It had a reason.'],
  ['const MAX_LAMPS = 2', 'Somebody bought 400 lamps.'],
  ['login.keep = 30', 'After 212 complaints.'],
];
/** The five that stay to the end, in the order of the last list, each as it is broken on the wall. */
export const LAST_FIVE: string[][] = [
  ['Nobody', 'wants three', 'chairs.'], ['The plane', 'goes there on', 'Tuesdays.'], ['Bjørvik Bank', 'needs two', 'seconds to', 'answer.'],
  ['The bank', 'sleeps for an', 'hour at night.'], ['Somebody', 'bought 400', 'lamps.'],
];
/** The wall of the shop, in the order of SALES in scenes.tsx: the reason in the code that each thing is behind. The last two belong to things over the frame. */
export const BEHIND: string[] = [
  'At 81 the wood looks grey.', 'A blind customer wrote to us.', '', '', '',
  'Six was the one with the lamps.', 'The till in Tromsø is 2 minutes late.', 'Eight digits, and only in Norway.', 'People cancel in the first minute.', 'Gift cards.',
  'The law says ten years.', 'The smallest phone people buy on.', 'The plane goes there on Tuesdays.', 'A real chair went to a test address.', 'Old iPads lose the first tap.',
  'The box weighs 200 grams.', 'Olav always types two spaces.', 'Somebody bought 400 lamps.', 'The bank sleeps for an hour at night.', REASON,
  'Nobody wants three chairs.', 'Screen readers need a moment.', 'So they do not all wake up at once.', 'Sixty meets the backup.',
  'February.', 'For the label printer.', 'Ingunn had two accounts.', 'The fourth try locks the card.', '', '', '', '',
  'The very first line. 4 June 2016.', 'Support wants the newest first.',
];
