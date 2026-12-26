// Fetches the leg. It starts before the 3D code has arrived, so neither waits for the other.

const get = async (file) => {
  const answer = await fetch(file);
  if (!answer.ok) throw new Error(`${file} answered ${answer.status}`);
  return answer;
};

/** The scan, with a count of how much of it has arrived. */
export async function download(onProgress) {
  const scan = get('data/leg.bin');
  scan.catch(() => {}); // reported below, once the other file is in
  const data = await (await get('data/leg.json')).json();
  const reader = (await scan).body.getReader();
  const whole = new Uint8Array(data.bytes);
  let have = 0;
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    if (have + next.value.length > data.bytes) throw new Error('data/leg.bin is the wrong size');
    whole.set(next.value, have);
    have += next.value.length;
    onProgress(have / data.bytes);
  }
  if (have !== data.bytes) throw new Error('data/leg.bin was cut short');
  return { data, buffer: whole.buffer };
}
