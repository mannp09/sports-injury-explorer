// The warnings that belong to more than one injury. Each is ['sentence', ...source ids].

/** For every injury whose repair can be an operation. */
export const INFECTION = ['After surgery, fever, spreading redness, drainage or a hot, swollen joint needs a call to the surgeon that day.', 'infection', 'aclHome'];

export const CLOT = [
  ['A blood clot can feel like a calf strain, and can follow an injury, surgery or time in a cast or boot. Get new calf swelling, pain or redness checked the same day.', 'lewis2020', 'dvt'],
  ['For chest pain, trouble breathing or coughing up blood, call 911.', 'embolism'],
];

export const OUT_OF_PLACE = ['If the knee looks out of place, or the foot is cold, pale, numb or weak, go to the emergency room. An artery may be torn, even if the knee slips back.', 'medina2014', 'boyce2015'];

export const COMPARTMENT = ['Pain far worse than the injury, a tight muscle, pain on stretching it, or tingling can be compartment syndrome. Go to the emergency room. Numbness is a late sign.', 'compartment'];

/** A step two knee tests share. */
export const KNEE_XRAY = ['After a knee injury, X-ray if any: age 55 or older, tender only at the kneecap or at the top of the fibula, cannot bend to 90°, or could not take four steps, both then and at the exam.', 'ebell2005'];
