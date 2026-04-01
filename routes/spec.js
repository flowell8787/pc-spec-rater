const express = require('express');
const si = require('systeminformation');
const router = express.Router();

router.get('/spec', async (req, res) => {
  try {
    const [cpu, graphics, mem, disks] = await Promise.all([
      si.cpu(),
      si.graphics(),
      si.mem(),
      si.diskLayout(),
    ]);

    const gpuControllers = graphics.controllers || [];
    const primaryGpu = gpuControllers[0] || {};

    const primaryDisk = disks[0] || {};
    const displays = graphics.displays || [];
    const primaryDisplay = displays[0] || {};

    const spec = {
      cpu: {
        brand: cpu.brand || '不明',
        manufacturer: cpu.manufacturer || '不明',
        model: cpu.model || cpu.brand || '不明',
        cores: cpu.cores || 0,
        physicalCores: cpu.physicalCores || 0,
        speed: cpu.speed || 0,
        speedMax: cpu.speedMax || 0,
      },
      gpu: {
        model: primaryGpu.model || '内蔵GPU',
        vendor: primaryGpu.vendor || '不明',
        vram: primaryGpu.vram || 0,
        vramDynamic: primaryGpu.vramDynamic || false,
      },
      memory: {
        totalGB: Math.round((mem.total / 1024 / 1024 / 1024) * 10) / 10,
      },
      storage: {
        type: primaryDisk.type || '不明',
        name: primaryDisk.name || '不明',
        totalGB: Math.round((primaryDisk.size / 1024 / 1024 / 1024) * 10) / 10,
      },
      display: {
        resolutionX: primaryDisplay.resolutionX || 1920,
        resolutionY: primaryDisplay.resolutionY || 1080,
        currentResX: primaryDisplay.currentResX || primaryDisplay.resolutionX || 1920,
        currentResY: primaryDisplay.currentResY || primaryDisplay.resolutionY || 1080,
        refreshRate: primaryDisplay.currentRefreshRate || primaryDisplay.refreshRate || 60,
      },
    };

    spec.evaluation = generateEvaluation(spec);

    res.json(spec);
  } catch (err) {
    console.error('スペック取得エラー:', err);
    res.status(500).json({ error: 'スペック取得に失敗しました', detail: err.message });
  }
});

function generateEvaluation(spec) {
  return {
    cpu: evaluateCpu(spec.cpu),
    gpu: evaluateGpu(spec.gpu),
    memory: evaluateMemory(spec.memory),
    storage: evaluateStorage(spec.storage),
    display: evaluateDisplay(spec.display),
    overall: evaluateOverall(spec),
  };
}

function evaluateCpu(cpu) {
  const cores = cpu.cores || 0;
  const speed = cpu.speed || 0;
  const brand = cpu.brand || '';

  let rating = '★★★';
  let comment = '';

  if (brand.includes('i9') || brand.includes('Ryzen 9') || brand.includes('Core Ultra 9')) {
    rating = '★★★★★';
    comment = `${brand}…これは本物のモンスターマシン！動画編集もAI処理も「お任せあれ」と言わんばかりの怪物CPU。電気代だけ注意してください。`;
  } else if (brand.includes('i7') || brand.includes('Ryzen 7') || brand.includes('Core Ultra 7')) {
    rating = '★★★★☆';
    comment = `${brand}は優秀な働き者。マルチタスクも重い作業も難なくこなす頼れる存在。${cores}コアで同時並行処理も余裕、まさにデキる社員。`;
  } else if (brand.includes('i5') || brand.includes('Ryzen 5') || brand.includes('Core Ultra 5')) {
    rating = '★★★☆☆';
    comment = `${brand}は「普通」の代名詞——でも普通って実はすごいこと。日常作業なら余裕で、軽いゲームや動画視聴も問題なし。堅実な選択です。`;
  } else if (brand.includes('i3') || brand.includes('Ryzen 3')) {
    rating = '★★☆☆☆';
    comment = `${brand}…Chromeタブを30枚同時に開くのはやめておきましょう。でも書類作成やメールなら十分！コスパの申し子です。`;
  } else if (brand.includes('Celeron') || brand.includes('Pentium') || brand.includes('Atom')) {
    rating = '★☆☆☆☆';
    comment = `${brand}……これはもはや「動けば御の字」の哲学CPU。重い作業は諦めて、ブラウジングとメールに集中しましょう。忍耐も一つの才能。`;
  } else if (brand.includes('Apple M')) {
    rating = '★★★★★';
    comment = `${brand}！Appleシリコンの覇者！爆速かつ省電力という神性能。これを使っていれば「えっMacなの？」と絶対に言われます。`;
  } else {
    if (cores >= 16) {
      rating = '★★★★★';
      comment = `${cores}コアという圧倒的物量作戦！レンダリングもコンパイルも力押しで解決する漢のCPU。電力会社に感謝しながら使いましょう。`;
    } else if (cores >= 8) {
      rating = '★★★★☆';
      comment = `${cores}コア搭載で現代の重い作業もこなせる実力者。${speed}GHzのクロックも申し分なし。2025年基準でも十分戦えます。`;
    } else {
      rating = '★★★☆☆';
      comment = `${brand || 'お使いのCPU'}は${cores}コア構成。普段使いには困りませんが、重い処理には「少々お待ちください」の精神で臨みましょう。`;
    }
  }

  return { rating, comment, label: 'CPU', detail: `${brand} / ${cores}コア / ${speed}GHz` };
}

function evaluateGpu(gpu) {
  const model = (gpu.model || '').toLowerCase();
  const vram = gpu.vram || 0;

  let rating = '★★★';
  let comment = '';

  if (model.includes('rtx 40') || model.includes('rtx40')) {
    rating = '★★★★★';
    comment = `${gpu.model}とは豪勢な！4K120fps？余裕です。AIイラスト生成？得意です。スペック自慢の宴会芸にもなる最強GPU。VRAM ${vram}MBはもはや別次元。`;
  } else if (model.includes('rtx 30') || model.includes('rtx30')) {
    rating = '★★★★☆';
    comment = `${gpu.model}はまだまだ現役の名機！フルHDなら最高設定で爽快プレイ。AIも動かせてゲームも快適、コスパ最強世代の生き残りです。`;
  } else if (model.includes('rtx 20') || model.includes('rtx20')) {
    rating = '★★★☆☆';
    comment = `${gpu.model}……レイトレーシングの先駆者！でも最新ゲームでは設定を少し妥協する潔さも必要。現役は続けられますが世代交代の風も吹き始めています。`;
  } else if (model.includes('gtx 16') || model.includes('gtx16')) {
    rating = '★★★☆☆';
    comment = `${gpu.model}は「コスパの鬼」として名を馳せた一枚。レイトレなしで快適FPSなら今でも主役級。欲張らなければ十分戦えます！`;
  } else if (model.includes('gtx 10') || model.includes('gtx10') || model.includes('gtx 9') || model.includes('gtx9')) {
    rating = '★★☆☆☆';
    comment = `${gpu.model}……懐かしい！5〜10年前の名機ですが今や「重い作業は難しい」の域に。フルHD軽めゲームならまだ戦えます。そろそろ引退の時かも？`;
  } else if (model.includes('rx 7') || model.includes('rx7')) {
    rating = '★★★★★';
    comment = `AMD ${gpu.model}！コスパ王の最新作。価格帯を超えた性能でNVIDIAに勝負を挑む実力者。オープンソース精神でドライバも改善中です！`;
  } else if (model.includes('rx 6') || model.includes('rx6')) {
    rating = '★★★★☆';
    comment = `AMD ${gpu.model}は高VRAM搭載で将来性あり！レンダリングや重いゲームも堂々対応。Radeon派の矜持を胸に今日も力走中です。`;
  } else if (model.includes('intel') || model.includes('arc') || model.includes('uhd') || model.includes('iris')) {
    if (model.includes('arc')) {
      rating = '★★★☆☆';
      comment = `Intel Arc ${gpu.model}は期待の新星！まだ荒削りな部分もありますが、内蔵GPUを超えた性能は本物。ドライバ成熟とともに化ける可能性大です！`;
    } else {
      rating = '★★☆☆☆';
      comment = `内蔵GPU（${gpu.model}）での運用……ゲームはほぼ諦めモードですが、動画再生や事務作業なら問題なし。外部GPU増設でこのPCは生まれ変わります！`;
    }
  } else if (model.includes('apple') || model.includes('m1') || model.includes('m2') || model.includes('m3') || model.includes('m4')) {
    rating = '★★★★★';
    comment = `Apple GPU統合アーキテクチャ！CPUと一体化した爆速GPU。メタル APIの恩恵でクリエイティブ作業は別格。ゲームライブラリが少ないのは残念ですが…`;
  } else {
    if (vram >= 8000) {
      rating = '★★★★☆';
      comment = `VRAM ${vram}MBの${gpu.model}！豊富なVRAMで重い作業も余裕。AI画像生成も快適にこなせる実力者です。`;
    } else if (vram >= 4000) {
      rating = '★★★☆☆';
      comment = `VRAM ${vram}MBの${gpu.model}。現代の標準的な性能で、日常的なグラフィック作業には十分対応できます。`;
    } else {
      rating = '★★☆☆☆';
      comment = `${gpu.model}……VRAM ${vram}MBはちょっと心許ない。重いゲームや3D作業は覚悟が必要ですが、普段使いには問題なしです！`;
    }
  }

  return { rating, comment, label: 'GPU', detail: `${gpu.model} / VRAM ${vram}MB` };
}

function evaluateMemory(memory) {
  const gb = memory.totalGB || 0;
  const chromeTabs = Math.floor(gb * 1024 / 100); // 約100MB/タブと仮定

  let rating = '★★★';
  let comment = '';

  if (gb >= 64) {
    rating = '★★★★★';
    comment = `${gb}GBのRAMとは…Chromeタブを${chromeTabs}個開いても余裕の超重量級メモリ！仮想マシンを5台同時起動しても顔色一つ変えません。本当に全部使い切れますか？`;
  } else if (gb >= 32) {
    rating = '★★★★☆';
    comment = `${gb}GBのRAMは現代の正解解答！動画編集、ゲーム、開発環境を同時起動しても笑顔でこなせます。Chromeタブ${chromeTabs}個分の余裕、快適そのものです。`;
  } else if (gb >= 16) {
    rating = '★★★☆☆';
    comment = `${gb}GBは「2024年の普通」。Chromeタブ${chromeTabs}個程度なら余裕ですが、重い作業を同時にやり始めると「そろそろ休ませて…」と言いたそうな表情になります。`;
  } else if (gb >= 8) {
    rating = '★★☆☆☆';
    comment = `${gb}GBのRAM……Chromeタブを${chromeTabs}個開いたら他のアプリが悲鳴を上げます。「タブは5個まで」を心がけると幸せに暮らせます。増設を検討してみては？`;
  } else {
    rating = '★☆☆☆☆';
    comment = `${gb}GBのRAMは2024年では修行の域！OSを起動しただけでメモリが「もう無理です」と言い始めます。増設は急務、これは愛情表現です。`;
  }

  return { rating, comment, label: 'メモリ', detail: `${gb}GB RAM` };
}

function evaluateStorage(storage) {
  const type = (storage.type || '').toUpperCase();
  const gb = storage.totalGB || 0;
  const tb = (gb / 1024).toFixed(1);

  let rating = '★★★';
  let comment = '';

  const isSSD = type === 'SSD' || type === 'NVME';
  const isNVMe = type === 'NVME' || (storage.name || '').toLowerCase().includes('nvme');

  if (isNVMe || type === 'NVME') {
    if (gb >= 2000) {
      rating = '★★★★★';
      comment = `NVMe SSD ${tb}TB！起動は5秒以内、ファイル転送は風の速さ。${tb}TBの容量で映画4K作品を何本でも保存できます。これが最速ストレージの頂点です！`;
    } else {
      rating = '★★★★☆';
      comment = `NVMe SSD ${gb}GBは爆速の申し子！Windowsの起動時間が「あれ、もう起動した？」レベル。${gb}GBあれば当分は容量不足の心配もなし。`;
    }
  } else if (isSSD) {
    if (gb >= 1000) {
      rating = '★★★★☆';
      comment = `SATA SSD ${tb}TBは安定の実力者。NVMeには及ばずとも、HDDとの差は天と地。起動もサクサク、${tb}TBの余裕で保存を気にせず作業できます。`;
    } else {
      rating = '★★★☆☆';
      comment = `SATA SSD ${gb}GB。HDDよりずっと速くて快適！ただ${gb}GBは少し心許ない場合も。ゲームを数本入れたらもう「容量不足です」のお知らせが来るかもしれません。`;
    }
  } else {
    if (gb >= 2000) {
      rating = '★★☆☆☆';
      comment = `HDD ${tb}TB……大容量は素晴らしいですが起動が遅い！PCを起動してからコーヒーを淹れてちょうど良いタイミングで使える、ゆったりライフスタイル向けです。`;
    } else {
      rating = '★☆☆☆☆';
      comment = `HDD ${gb}GB……起動のたびに深呼吸が必要なレベルの遅さ。SSDへの換装で別のPCに生まれ変われます。投資対効果が最も高いアップグレードですよ！`;
    }
  }

  return { rating, comment, label: 'ストレージ', detail: `${type} ${gb}GB` };
}

function evaluateDisplay(display) {
  const w = display.currentResX || display.resolutionX || 1920;
  const h = display.currentResY || display.resolutionY || 1080;
  const hz = display.refreshRate || 60;

  let rating = '★★★';
  let comment = '';

  const is4K = w >= 3840;
  const is1440p = w >= 2560 && h >= 1440;
  const isHighHz = hz >= 120;
  const is165Hz = hz >= 165;
  const is240Hz = hz >= 240;

  if (is4K && is240Hz) {
    rating = '★★★★★';
    comment = `4K ${hz}Hz……これはもはや人類の目では処理しきれない超贅沢モニタ！グラフィックデザインも映像制作もゲームも、全てが別次元の美しさで展開されます。`;
  } else if (is4K) {
    rating = '★★★★★';
    comment = `4K（${w}×${h}）の世界へようこそ！テキストのシャープさ、画像の精細さが次元違い。ただし目が良すぎて低解像度コンテンツが物悲しく見えるようになります。`;
  } else if (is1440p && is165Hz) {
    rating = '★★★★★';
    comment = `QHD ${hz}Hzはゲーマー御用達の最強バランス！滑らかさと鮮明さを両立した「欲しいものが全部ある」モニタ。FPSゲームで負けたらそれは腕の問題です。`;
  } else if (is1440p) {
    rating = '★★★★☆';
    comment = `QHD（${w}×${h}）は作業効率の要！フルHDより広い作業スペースで、コーディングも資料作成もデュアルウィンドウ運用が捗ります。目が疲れにくいのも嬉しい。`;
  } else if (isHighHz) {
    rating = '★★★★☆';
    comment = `フルHD ${hz}Hzはゲーマーの定番！滑らかな映像でFPSゲームの敵が「見えやすい」と感じる域。60Hzに戻れない体になってしまったあなたへ。`;
  } else if (w >= 1920) {
    rating = '★★★☆☆';
    comment = `フルHD（1920×1080）60Hzは「普通」の代名詞——でも普通は正義。大多数のコンテンツが最適化されているこの解像度、実はとても賢い選択です。`;
  } else {
    rating = '★★☆☆☆';
    comment = `${w}×${h}の解像度……小さい画面や古いモニタかな？作業スペースの狭さを感じる場面もありますが、コンパクトさが逆に集中力を上げる場合もあります（前向き解釈）。`;
  }

  return { rating, comment, label: 'ディスプレイ', detail: `${w}×${h} / ${hz}Hz` };
}

function evaluateOverall(spec) {
  const scores = {
    cpu: scoreCpu(spec.cpu),
    gpu: scoreGpu(spec.gpu),
    memory: scoreMemory(spec.memory),
    storage: scoreStorage(spec.storage),
    display: scoreDisplay(spec.display),
  };

  const avg = Object.values(scores).reduce((a, b) => a + b, 0) / 5;

  let title = '';
  let comment = '';

  if (avg >= 4.5) {
    title = '2025年最前線ハイエンドPC';
    comment = '圧倒的なスペックを誇る最強マシン！このPCがあれば何でもできます。強いて言えばお財布が少し軽くなったことだけが弱点です。';
  } else if (avg >= 3.5) {
    title = '2024年基準バランス優秀PC';
    comment = 'バランスの取れた優等生マシン！どんな作業も「まあまあ」以上でこなせる頼れる相棒。欲を言えばどこかもう一段階アップグレードすると最高です。';
  } else if (avg >= 2.5) {
    title = '2020年前後の堅実中堅PC';
    comment = '日常使いには十分だけれど、重い作業では我慢が必要な場面も。ストレスを感じてきたら部分アップグレードを検討する頃合いかもしれません。';
  } else if (avg >= 1.5) {
    title = '2015年あたりからの歴戦ベテランPC';
    comment = 'これだけ使い続けてきたこのPC、ある意味で愛着の結晶です。でもそろそろ「引退」か「大幅アップグレード」を真剣に考える時期が来ています。';
  } else {
    title = '時代の証人・レトロPC';
    comment = '動いていること自体が奇跡に近い！このPCとの日々は忍耐と愛情の物語。新しいPCへの移行を、未来の自分へのプレゼントとして贈りましょう。';
  }

  return { title, comment, scores, avgScore: Math.round(avg * 10) / 10 };
}

function scoreCpu(cpu) {
  const brand = cpu.brand || '';
  const cores = cpu.cores || 0;
  if (brand.match(/i9|Ryzen 9|Core Ultra 9|Apple M[34]/)) return 5;
  if (brand.match(/i7|Ryzen 7|Core Ultra 7|Apple M[12]/)) return 4;
  if (brand.match(/i5|Ryzen 5|Core Ultra 5/)) return 3;
  if (brand.match(/i3|Ryzen 3/)) return 2;
  if (brand.match(/Celeron|Pentium|Atom/)) return 1;
  if (cores >= 16) return 5;
  if (cores >= 8) return 4;
  if (cores >= 4) return 3;
  return 2;
}

function scoreGpu(gpu) {
  const model = (gpu.model || '').toLowerCase();
  const vram = gpu.vram || 0;
  if (model.match(/rtx 40|rtx40|rx 7[5-9]|m[34] (pro|max|ultra)/)) return 5;
  if (model.match(/rtx 30|rtx30|rx 6[5-9]|arc a[57]/)) return 4;
  if (model.match(/rtx 20|rtx20|rx 5[5-9]|gtx 16|gtx16/)) return 3;
  if (model.match(/gtx 10|gtx10|rx 5[0-4]|vega/)) return 2;
  if (model.match(/uhd|iris|hd graphics|gtx 9|gtx9/)) return 1;
  if (vram >= 8000) return 4;
  if (vram >= 4000) return 3;
  if (vram >= 2000) return 2;
  return 1;
}

function scoreMemory(memory) {
  const gb = memory.totalGB || 0;
  if (gb >= 64) return 5;
  if (gb >= 32) return 4;
  if (gb >= 16) return 3;
  if (gb >= 8) return 2;
  return 1;
}

function scoreStorage(storage) {
  const type = (storage.type || '').toUpperCase();
  const gb = storage.totalGB || 0;
  const isNVMe = type === 'NVME' || (storage.name || '').toLowerCase().includes('nvme');
  const isSSD = type === 'SSD' || isNVMe;
  if (isNVMe && gb >= 1000) return 5;
  if (isNVMe) return 4;
  if (isSSD && gb >= 1000) return 4;
  if (isSSD) return 3;
  if (gb >= 2000) return 2;
  return 1;
}

function scoreDisplay(display) {
  const w = display.currentResX || display.resolutionX || 1920;
  const hz = display.refreshRate || 60;
  let score = 3;
  if (w >= 3840) score = 5;
  else if (w >= 2560) score = 4;
  else if (w >= 1920) score = 3;
  else score = 2;
  if (hz >= 144 && score < 5) score += 1;
  return Math.min(score, 5);
}

module.exports = router;
