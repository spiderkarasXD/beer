'use strict';
(() => {
  const russian = {
    А: "влдаолдцт3894",
    Б: "78ем9т4325243895тм72",
    В: "атдлжиыфвеи0653",
    Г: "тмщышевз34",
    Д: "34три537уиадлвы",
    Е: "ь02м392м7",
    Ё: "ь02м392м8",
    Ж: "тт32м4о35т2",
    З: "3и45рт647ь8",
    И: "49и357т7т50иц7",
    Й: "49и357т7т50иц8",
    К: "тй89и5446",
    Л: "7ьт47тть75",
    М: "7ь65бь47456ь7",
    Н: "8674ь5б867куекв",
    О: "ь7т3567о5643654",
    П: "т76376534ывтн",
    Р: "вьтапгь67767ь5ке",
    С: "пиавые54",
    Т: "т65436отекнр",
    У: "6т54у65т6цу3",
    Ф: "74567о5тнит7546",
    Х: "547т456756т85",
    Ц: "7ль564л7от546р546",
    Ч: "87645ьт5куьлнаенген",
    Ш: "аеткуну45654н",
    Щ: "аеткуну45654н1",
    Ъ: "22987т6и0222лвдпфы1",
    Ы: "22987т6и0222лвдпфы3",
    Ь: "22987т6и0222лвдпфы2",
    Э: "638ь54и96346и0345",
    Ю: "е0ц4539и587т3450879345",
    Я: "еьекутнтек6ня",
  };
  const legacy = {
    A: "z99x11v",
    B: "bb77beer00",
    C: "c_shakal_99",
    D: "d88_vottak_2",
    E: "e_pivo_1",
    F: "f_44_ff",
    G: "g_top_g_7",
    H: "h_hh_888",
    I: "i_eye_111",
    J: "j_jack_55",
    K: "k_kick_0",
    L: "l_lose_77",
    M: "m_m_444555",
    N: "n_nitro_9",
    O: "o_zero_00",
    P: "p_pub_4",
    Q: "q_quest_1",
    R: "r_root_66",
    S: "s_snk_33",
    T: "t_tank_4",
    U: "u_unit_22",
    V: "v_v_666",
    W: "w_wow_7",
    X: "x_xxx_0",
    Y: "y_yes_9",
    Z: "z_zzz_1",
  };
  const english = {
    A: ["8q8q2euf2xj5946109ne", "p8b134d584s72n1", "t9o6xwc6n429017j"],
    B: ["m2p38jusgi1465050ge", "7337x8tz2n9kc2", "9e9ja6t37o4ld1rzu78"],
    C: ["mk950h90ahd38m6117u9", "0p744e2okss7nd", "214n366unxts15"],
    D: ["j8239r33c3x1jv13p", "inh7v1166uh7md9u87", "0qmmdu716pt7o12az0"],
    E: ["m3u4l88of7xu1hd6", "j0n07b94hu4cpr15b8", "jl2d3qt3tm9v1d"],
    F: ["8x51oncp5k67ef0wtw7s", "k4674nze683u38g15", "f3q0zd5qp80v4627n8"],
    G: ["r0ydo610d86r997h6rk", "93yvqijgp906o556bd", "d898vgpvdg5119949"],
    H: ["woe9vuyl896iqhia6pv", "m1fgb054m05srn52d24r", "zou111r64n83a4nat0k"],
    I: ["f8e9dau1l7y3da5knqf", "9rru88yrgty4v59yp0i", "4oo83epu3snna80h0"],
    J: ["7e28j6sd0t8uqd4o5", "lwvca1wt90g374njgt0", "n72s5f4rm31rfc1r"],
    K: ["exjv3zkunj8j04itya9", "vos1ld15oqtx208", "3r125wq66xbahzt439"],
    L: ["v5u9n93w49niqk3hd", "ju7385z95bsafdxlp", "4cz60w3dh3bd0m"],
    M: ["9knc56ub96542qy", "f0aeotqt9gm8ed", "78nwitgl7h2jh50"],
    N: ["11q9b6efbl6ex8ed", "9mnvg5vnta9o2vj971k", "5hseyqfe1jfp9a"],
    O: ["1hgp3xplt2t17nhq45", "g84hw1a5r078pc39", "fgf5955z8i55wl1z"],
    P: ["3ii9k7i7tds09p1vg", "pn6y444sromap9l", "gdty0922b24k4517dk"],
    Q: ["hxo3r1qlirjye52n0", "kgedt8dbq2h3r8buz", "szwmy3kzobuysz"],
    R: ["bhhglpn6v64bd2r", "wqwsyk8lpkdqm6", "gf16wgr75gss9u54"],
    S: ["5ba2oti8t558to", "o0tbk37p947e3c75cj", "0s2vz1nm9a7y21553da"],
    T: ["0v7grx13bu10lh2w", "c6y4s00hly2smwjp5b", "25t181v2nb78zgxug8d4"],
    U: ["d43fcnqf5l65ma1l", "g63844k54l3weqn2fe", "83huylsxrn9sxav"],
    V: ["ec68srrvk850kaqb", "88z858x1901q6o4en", "6nid1x4c76flhs1m4"],
    W: ["3ve474pg35o004h6joj", "2l0pp72j9taxk812it3", "w1zz53x0003tvkqs"],
    X: ["08g046c0mr4672x9ryc", "976509a9r2l6hsfv3j0f", "6qzg05t9c479321"],
    Y: ["n190e1mmh440cs5yl7", "tr0117r067qwq13z", "ja65snr9xan81m0mn0cv"],
    Z: ["4tqfmfyen2tc4nc8f", "dtsfr2fb7j1j6k0", "pexvnd3o1pjg8x4pje1"],
  };
  const noise = 'папук';
  const byInitial = new Map();
  function register(letter, code) {
    if (!byInitial.has(code[0])) byInitial.set(code[0], []);
    byInitial.get(code[0]).push({letter, code});
  }
  for (const [letter, code] of Object.entries({...russian, ...legacy})) register(letter, code);
  for (const [letter, variants] of Object.entries(english)) {
    for (const code of variants) register(letter, code);
  }
  // Old Щ is exactly Ш followed by 1. Disambiguate new Ш before a digit.
  register('Ш', russian.Ш + 'ш');
  for (const group of byInitial.values()) group.sort((a,b) => b.code.length - a.code.length);

  function toBeer(text, random = Math.random) {
    let result = '', i = 0;
    for (const ch of text) {
      i += ch.length;
      const key = ch.toUpperCase();
      const variants = english[key];
      let code = variants ? variants[Math.floor(random() * variants.length)] : russian[key];
      if (!code) { result += ch; continue; }
      if (key === 'Ш' && text[i] === '1') code += 'ш';
      result += code;
      if (random() < 0.08) result += noise;
    }
    return result;
  }

  function fromBeer(text) {
    let result = '', matched = 0;
    for (let i = 0; i < text.length;) {
      const token = byInitial.get(text[i])?.find(({code}) => text.startsWith(code, i));
      if (!token) { result += text[i++]; continue; }
      const start = i;
      result += token.letter;
      i += token.code.length;
      if (text.startsWith(noise, i)) i += noise.length;
      matched += i - start;
    }
    return {text: result.toLowerCase(), ratio: matched / (text.replace(/\s/g, '').length || 1)};
  }
  globalThis.BeerCodec = Object.freeze({toBeer, fromBeer});
})();
