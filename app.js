/**
 * DeviceShare Platform
 * Vanilla JS single page application following the provided specification.
 */

const AppState = {
  users: [],
  devices: [],
  reviews: [],
  rentals: [],
  notifications: [],
  favorites: [],
  activeUserId: null,
  activeDeviceId: null,
  filters: {
    keyword: "",
    category: "all",
    status: "all",
    maxPrice: 10000,
    rating: "all",
    sortOrder: "newest",
  },
  reviewFilters: {
    rating: "all",
    sort: "newest",
  },
};

const StorageKeys = {
  users: "ds_users",
  devices: "ds_devices",
  reviews: "ds_reviews",
  rentals: "ds_rentals",
  notifications: "ds_notifications",
  favorites: "ds_favorites",
  lastSeedVersion: "ds_seed_version",
};

const SEED_VERSION = "2025-01-20";

const DEVICE_CATEGORIES = [
  "ヘッドホン",
  "スマートウォッチ",
  "カメラ",
  "タブレット",
  "VRゴーグル",
  "スマートグラス",
];

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const formatCurrency = (value) =>
  new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" }).format(value);

const formatRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours <= 0) {
      const minutes = Math.floor(diff / (1000 * 60));
      return minutes <= 1 ? "たった今" : `${minutes}分前`;
    }
    return `${hours}時間前`;
  }
  if (days < 7) return `${days}日前`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}週間前`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}か月前`;
  const years = Math.floor(days / 365);
  return `${years}年前`;
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const Toast = (() => {
  const container = qs("#toastContainer");
  const show = (message, variant = "default") => {
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${variant}`;
    toast.setAttribute("role", "status");
    toast.innerHTML = `
      <span>${message}</span>
      <button class="toast-close" aria-label="閉じる">
        <span class="material-icon" aria-hidden="true">close</span>
      </button>
    `;
    container.appendChild(toast);
    const remove = () => {
      toast.classList.add("hidden");
      setTimeout(() => toast.remove(), 200);
    };
    toast.querySelector("button").addEventListener("click", remove);
    setTimeout(remove, 4000);
  };
  return { show };
})();

const Storage = {
  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  read(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (error) {
      console.warn("Storage read failed", key, error);
      return fallback;
    }
  },
};

const createSeedData = () => {
  const users = [
    {
      id: "user_001",
      name: "佐藤 拓海",
      bio: "ハイエンドのガジェット収集が趣味。最新テクノロジーの体験をみんなに共有することがモットーです。",
      avatar:
        "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=200&q=80",
      trustScore: 4.9,
      loanCount: 142,
      averageRating: 4.8,
      joinDate: "2023-02-15",
      location: "東京",
    },
    {
      id: "user_002",
      name: "田中 美咲",
      bio: "デジタルクリエイター。撮影機材とVRデバイスを中心にレンタル提供しています。",
      avatar:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
      trustScore: 4.7,
      loanCount: 96,
      averageRating: 4.6,
      joinDate: "2023-08-04",
      location: "横浜",
    },
    {
      id: "user_003",
      name: "高橋 優人",
      bio: "アウトドア好きのエンジニア。アクションカメラやウェアラブルを中心に使っています。",
      avatar:
        "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=200&q=80",
      trustScore: 4.6,
      loanCount: 78,
      averageRating: 4.5,
      joinDate: "2024-01-22",
      location: "札幌",
    },
    {
      id: "user_004",
      name: "山本 彩",
      bio: "在宅ワーク向けのガジェットやタブレットを多数所有。実際に体験してから購入してほしい派です。",
      avatar:
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80",
      trustScore: 4.8,
      loanCount: 105,
      averageRating: 4.7,
      joinDate: "2024-04-10",
      location: "大阪",
    },
    {
      id: "user_005",
      name: "中村 海斗",
      bio: "XRエンジニア。VR/AR機器の検証を兼ねて体験レンタルを提供しています。",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      trustScore: 4.9,
      loanCount: 164,
      averageRating: 4.8,
      joinDate: "2022-11-30",
      location: "福岡",
    },
  ];

  const devices = [
    {
      id: "device_001",
      ownerId: "user_001",
      name: "Sony WH-1000XM5",
      brand: "Sony",
      category: "ヘッドホン",
      status: "available",
      pricePerDay: 2800,
      createdAt: "2024-07-12",
      image:
        "https://images.unsplash.com/photo-1526402463137-99c859b35b3c?auto=format&fit=crop&w=640&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1511470842370-5a4c24e6b9d8?auto=format&fit=crop&w=800&q=80",
      ],
      highlights: [
        "圧倒的なノイズキャンセリング性能で周囲の雑音を遮断",
        "最大30時間の連続再生と急速充電に対応",
        "マルチポイント接続でPCとスマホを同時接続",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/h6XM5",
        amazon: "https://amzn.to/3xm5sony",
      },
    },
    {
      id: "device_002",
      ownerId: "user_001",
      name: "Apple AirPods Max",
      brand: "Apple",
      category: "ヘッドホン",
      status: "unavailable",
      pricePerDay: 4200,
      createdAt: "2024-05-03",
      image:
        "https://images.unsplash.com/photo-1606214174585-fe31582dc6ee?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "空間オーディオとダイナミックヘッドトラッキングで没入体験",
        "通気性の高いニットメッシュヘッドバンドで長時間でも快適",
        "Appleデバイスとのシームレスな連携",
      ],
      purchaseLinks: {
        amazon: "https://amzn.to/airpods-max",
      },
    },
    {
      id: "device_003",
      ownerId: "user_001",
      name: "Bose QuietComfort Ultra",
      brand: "Bose",
      category: "ヘッドホン",
      status: "available",
      pricePerDay: 2600,
      createdAt: "2024-09-08",
      image:
        "https://images.unsplash.com/photo-1524678714210-9917a6c619c0?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "ハイレゾ対応の臨場感あるサウンドと静寂を両立",
        "軽量設計で移動やテレワークにも最適",
        "専用アプリで好みのサウンドにカスタマイズ可能",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/quietcomfort-ultra",
      },
    },
    {
      id: "device_004",
      ownerId: "user_002",
      name: "Apple Watch Series 9 (GPS + Cellular)",
      brand: "Apple",
      category: "スマートウォッチ",
      status: "available",
      pricePerDay: 2200,
      createdAt: "2024-06-02",
      image:
        "https://images.unsplash.com/photo-1557180295-76eee20ae8aa?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "血中酸素センサー搭載で健康管理がより詳細に",
        "ダブルタップジェスチャーで片手操作を実現",
        "セルラーモデルでiPhoneが近くになくても通信可能",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/applewatch9",
        amazon: "https://amzn.to/applewatch9",
      },
    },
    {
      id: "device_005",
      ownerId: "user_002",
      name: "Garmin Fenix 7 Pro",
      brand: "Garmin",
      category: "スマートウォッチ",
      status: "available",
      pricePerDay: 2500,
      createdAt: "2024-07-18",
      image:
        "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "ソーラー充電で最大22日間のバッテリーライフ",
        "高度なトレーニング指標と回復アドバイスを提供",
        "TOPOマップとマルチバンドGPSで山岳地帯でも正確な位置情報",
      ],
      purchaseLinks: {
        amazon: "https://amzn.to/garmin-fenix7",
      },
    },
    {
      id: "device_006",
      ownerId: "user_002",
      name: "Samsung Galaxy Watch6 Classic",
      brand: "Samsung",
      category: "スマートウォッチ",
      status: "maintenance",
      pricePerDay: 1800,
      createdAt: "2024-09-30",
      image:
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "回転ベゼルが復活し、直感的な操作感を実現",
        "睡眠コーチングや体組成分析など健康機能が充実",
        "Wear OS採用で豊富なアプリに対応",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/galaxy-watch6",
      },
    },
    {
      id: "device_007",
      ownerId: "user_003",
      name: "Canon EOS R6 Mark II",
      brand: "Canon",
      category: "カメラ",
      status: "available",
      pricePerDay: 4800,
      createdAt: "2024-03-22",
      image:
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=640&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1491921125492-f0b9c835b699?auto=format&fit=crop&w=800&q=80",
      ],
      highlights: [
        "高速AFと40コマ/秒連写で動きの速い被写体も逃さない",
        "4K60p 10bitで高品質な映像撮影が可能",
        "デュアルピクセルCMOS AF IIで人物・乗り物・動物を自動認識",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/canon-r6m2",
        amazon: "https://amzn.to/canon-r6",
      },
    },
    {
      id: "device_008",
      ownerId: "user_003",
      name: "Sony α7C II",
      brand: "Sony",
      category: "カメラ",
      status: "unavailable",
      pricePerDay: 5200,
      createdAt: "2024-05-18",
      image:
        "https://images.unsplash.com/photo-1519183071298-a2962be90b8e?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "コンパクトボディに有効約3300万画素のフルサイズセンサー",
        "AIプロセッシングユニットによる被写体認識AF",
        "4K60p/10bit撮影とS-Cinetoneで映画のような映像表現",
      ],
      purchaseLinks: {
        amazon: "https://amzn.to/sony-a7c2",
      },
    },
    {
      id: "device_009",
      ownerId: "user_003",
      name: "Fujifilm X-S20",
      brand: "Fujifilm",
      category: "カメラ",
      status: "available",
      pricePerDay: 3500,
      createdAt: "2024-08-06",
      image:
        "https://images.unsplash.com/photo-1513031300420-6633acb50c4d?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "2610万画素X-Trans CMOS 4センサー搭載",
        "最大6.2K/30p 10bit動画撮影に対応",
        "フィルムシミュレーションで色表現を自在に",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/fuji-xs20",
      },
    },
    {
      id: "device_010",
      ownerId: "user_005",
      name: "Meta Quest 3",
      brand: "Meta",
      category: "VRゴーグル",
      status: "available",
      pricePerDay: 3200,
      createdAt: "2024-10-05",
      image:
        "https://images.unsplash.com/photo-1580894897200-7b7d930096dd?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "4K相当の解像度で鮮明なMR体験を実現",
        "シースルー映像で現実と仮想をシームレスに融合",
        "PC不要のオールインワン設計で自由なプレイが可能",
      ],
      purchaseLinks: {
        amazon: "https://amzn.to/meta-quest3",
      },
    },
    {
      id: "device_011",
      ownerId: "user_005",
      name: "Sony PlayStation VR2",
      brand: "Sony",
      category: "VRゴーグル",
      status: "available",
      pricePerDay: 3000,
      createdAt: "2024-02-27",
      image:
        "https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "4K HDR OLEDディスプレイで没入感抜群の映像",
        "ヘッドセットフィードバックとアダプティブトリガーに対応",
        "視線トラッキングで直感的な操作が可能",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/psvr2",
      },
    },
    {
      id: "device_012",
      ownerId: "user_005",
      name: "Meta Quest Pro",
      brand: "Meta",
      category: "VRゴーグル",
      status: "maintenance",
      pricePerDay: 4500,
      createdAt: "2023-12-18",
      image:
        "https://images.unsplash.com/photo-1580894908300-699abf2f7f08?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "フルカラーMRカメラと顔表情トラッキングを搭載",
        "自宅のワークスペースが拡張現実に変わる",
        "プロフェッショナル用途に適したコントローラー",
      ],
      purchaseLinks: {
        amazon: "https://amzn.to/meta-quest-pro",
      },
    },
    {
      id: "device_013",
      ownerId: "user_004",
      name: "Apple iPad Pro 12.9 (M2)",
      brand: "Apple",
      category: "タブレット",
      status: "available",
      pricePerDay: 3400,
      createdAt: "2024-01-10",
      image:
        "https://images.unsplash.com/photo-1580983561371-7eefa157416c?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "Liquid Retina XDRディスプレイで映像制作にも最適",
        "M2チップ搭載でPC並みのパフォーマンス",
        "Apple Pencil (第2世代) とMagic Keyboardに対応",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/ipad-pro-m2",
        amazon: "https://amzn.to/ipad-pro-m2",
      },
    },
    {
      id: "device_014",
      ownerId: "user_004",
      name: "Microsoft Surface Pro 9",
      brand: "Microsoft",
      category: "タブレット",
      status: "available",
      pricePerDay: 3100,
      createdAt: "2024-03-05",
      image:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "第12世代Core i7搭載でオフィスワークも快適",
        "13インチPixelSenseタッチディスプレイ",
        "5G対応モデルで外出先でも高速通信",
      ],
      purchaseLinks: {
        amazon: "https://amzn.to/surface-pro9",
      },
    },
    {
      id: "device_015",
      ownerId: "user_004",
      name: "Anker Nebula Capsule 3 Laser",
      brand: "Anker",
      category: "スマートグラス",
      status: "available",
      pricePerDay: 2800,
      createdAt: "2024-09-12",
      image:
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=640&q=80",
      gallery: [],
      highlights: [
        "300ANSIルーメンのレーザー光源で鮮明な映像",
        "Android TV 11搭載で単体でも動画視聴可能",
        "手のひらサイズで簡単に持ち運べるプロジェクター",
      ],
      purchaseLinks: {
        rakuten: "https://a.r10.to/nebula-capsule3",
      },
    },
  ];

  const reviews = [
    {
      id: "review_001",
      deviceId: "device_001",
      rating: 5,
      title: "ノイズキャンセリングが別次元",
      body: "通勤電車での騒音がほぼ気にならないレベル。外音取り込みも自然で、仕事の集中力が上がりました。",
      authorName: "匿名ユーザー",
      authorAvatar: null,
      experienceDate: "2025-01-08",
      createdAt: "2025-01-10T09:15:00Z",
      helpfulCount: 6,
    },
    {
      id: "review_002",
      deviceId: "device_001",
      rating: 4,
      title: "音質はクリアで低音も十分",
      body: "普段はイヤホン派ですが、長距離移動時にはヘッドホンが便利。耳への圧迫が少なく疲れません。",
      authorName: "高木",
      authorAvatar: null,
      experienceDate: "2025-01-02",
      createdAt: "2025-01-05T12:20:00Z",
      helpfulCount: 2,
    },
    {
      id: "review_003",
      deviceId: "device_002",
      rating: 5,
      title: "Apple製品との連携が完璧",
      body: "iPhoneとMacの切り替えがスムーズで驚きました。シリアル化もレンタル用に丁寧に管理されていて安心です。",
      authorName: "田辺",
      authorAvatar: null,
      experienceDate: "2024-12-26",
      createdAt: "2024-12-28T14:10:00Z",
      helpfulCount: 4,
    },
    {
      id: "review_004",
      deviceId: "device_002",
      rating: 4,
      title: "重さだけが少しネック",
      body: "音質は最高峰ですが長時間の装着でやや疲れます。付属のケースがレンタル時に入っていたのが助かりました。",
      authorName: "匿名ユーザー",
      authorAvatar: null,
      experienceDate: "2024-12-18",
      createdAt: "2024-12-20T08:40:00Z",
      helpfulCount: 1,
    },
    {
      id: "review_005",
      deviceId: "device_004",
      rating: 5,
      title: "ジェスチャー操作が便利",
      body: "ダブルタップで電話に応答できるのが新鮮。睡眠ログも詳細で生活改善につながりました。",
      authorName: "三浦",
      authorAvatar: null,
      experienceDate: "2025-01-04",
      createdAt: "2025-01-06T16:05:00Z",
      helpfulCount: 3,
    },
    {
      id: "review_006",
      deviceId: "device_004",
      rating: 4,
      title: "セルラー機能を体験",
      body: "ランニング中にiPhoneなしで通知を受け取れて快適。Apple Musicのストリーミングも試せました。",
      authorName: "匿名ユーザー",
      authorAvatar: null,
      experienceDate: "2024-12-30",
      createdAt: "2025-01-02T10:45:00Z",
      helpfulCount: 2,
    },
    {
      id: "review_007",
      deviceId: "device_005",
      rating: 5,
      title: "登山で大活躍",
      body: "マルチバンドGPSが正確で心強い。バッテリーが全然減らず安心して行動できました。",
      authorName: "登山好き",
      authorAvatar: null,
      experienceDate: "2024-12-20",
      createdAt: "2024-12-23T11:15:00Z",
      helpfulCount: 5,
    },
    {
      id: "review_008",
      deviceId: "device_007",
      rating: 5,
      title: "動物撮影に最適",
      body: "AFの追従が優秀でシャッターチャンスを逃しません。ボディの状態も良くグリップがしっかりしています。",
      authorName: "カメラ女子",
      authorAvatar: null,
      experienceDate: "2025-01-03",
      createdAt: "2025-01-04T13:35:00Z",
      helpfulCount: 4,
    },
    {
      id: "review_009",
      deviceId: "device_007",
      rating: 4,
      title: "動画撮影でも熱暴走なし",
      body: "4K60pで撮影しましたが発熱が抑えられていました。手ブレ補正も優秀です。",
      authorName: "匿名ユーザー",
      authorAvatar: null,
      experienceDate: "2024-12-27",
      createdAt: "2024-12-29T18:25:00Z",
      helpfulCount: 2,
    },
    {
      id: "review_010",
      deviceId: "device_010",
      rating: 5,
      title: "MR体験が想像以上",
      body: "シースルーパススルーのクオリティが高く、作業机が一気に未来感。セットアップも分かりやすかったです。",
      authorName: "匿名ユーザー",
      authorAvatar: null,
      experienceDate: "2025-01-05",
      createdAt: "2025-01-07T09:25:00Z",
      helpfulCount: 6,
    },
    {
      id: "review_011",
      deviceId: "device_010",
      rating: 4,
      title: "解像度が大幅に向上",
      body: "Quest 2からの乗り換え検討のためにレンタル。細かい文字も読みやすくなっていました。",
      authorName: "XR研究員",
      authorAvatar: null,
      experienceDate: "2025-01-01",
      createdAt: "2025-01-03T07:55:00Z",
      helpfulCount: 3,
    },
    {
      id: "review_012",
      deviceId: "device_011",
      rating: 4,
      title: "FF16のVR体験が最高",
      body: "視線トラッキングのおかげでメニュー操作がスムーズ。装着感も向上していました。",
      authorName: "ゲーマー",
      authorAvatar: null,
      experienceDate: "2024-12-22",
      createdAt: "2024-12-24T20:05:00Z",
      helpfulCount: 4,
    },
    {
      id: "review_013",
      deviceId: "device_013",
      rating: 5,
      title: "映像制作の仮想マシンに最適",
      body: "DaVinci Resolveのカラーグレーディングを試せました。Mini LEDのコントラストが素晴らしいです。",
      authorName: "映像クリエイター",
      authorAvatar: null,
      experienceDate: "2024-12-28",
      createdAt: "2025-01-01T15:45:00Z",
      helpfulCount: 2,
    },
    {
      id: "review_014",
      deviceId: "device_014",
      rating: 4,
      title: "軽量で出張に便利",
      body: "タイプカバー付きで貸し出されておりそのままノートPCとして使えました。バッテリー持ちも良好。",
      authorName: "匿名ユーザー",
      authorAvatar: null,
      experienceDate: "2025-01-06",
      createdAt: "2025-01-08T11:05:00Z",
      helpfulCount: 1,
    },
    {
      id: "review_015",
      deviceId: "device_009",
      rating: 5,
      title: "フィルムシミュレーションが楽しい",
      body: "クラシックネガで撮影した写真がとても良い雰囲気。初心者でも扱いやすいボディです。",
      authorName: "Tomoko",
      authorAvatar: null,
      experienceDate: "2024-12-24",
      createdAt: "2024-12-27T14:20:00Z",
      helpfulCount: 3,
    },
    {
      id: "review_016",
      deviceId: "device_005",
      rating: 4,
      title: "トレランで活用",
      body: "トレーニングレディネス指標がかなり参考になる。充電ケーブルやスペアバンドも付属していて助かりました。",
      authorName: "ランナー",
      authorAvatar: null,
      experienceDate: "2024-12-31",
      createdAt: "2025-01-02T09:45:00Z",
      helpfulCount: 1,
    },
    {
      id: "review_017",
      deviceId: "device_013",
      rating: 4,
      title: "Apple Pencilの追従性を体験",
      body: "Procreateでイラスト制作を試しました。ペン入力が滑らかで購入を決めました。",
      authorName: "デザイナー志望",
      authorAvatar: null,
      experienceDate: "2025-01-03",
      createdAt: "2025-01-05T12:05:00Z",
      helpfulCount: 2,
    },
    {
      id: "review_018",
      deviceId: "device_010",
      rating: 5,
      title: "家族でMRゲームを満喫",
      body: "レンタル時にセットアップガイドが付いていて安心。ガーディアン設定もすぐに理解できました。",
      authorName: "ファミリー",
      authorAvatar: null,
      experienceDate: "2025-01-07",
      createdAt: "2025-01-09T09:55:00Z",
      helpfulCount: 5,
    },
    {
      id: "review_019",
      deviceId: "device_007",
      rating: 5,
      title: "夜景撮影にも強い",
      body: "高感度撮影でもノイズが少なく感動。レンタル管理が丁寧でCFexpressカードも同梱されていました。",
      authorName: "夜景愛好家",
      authorAvatar: null,
      experienceDate: "2024-12-25",
      createdAt: "2024-12-26T22:10:00Z",
      helpfulCount: 3,
    },
    {
      id: "review_020",
      deviceId: "device_011",
      rating: 4,
      title: "ビートセイバーを堪能",
      body: "PS5と一緒にセットアップ済みで貸し出されて便利。ケーブル1本で接続できるのが楽です。",
      authorName: "匿名ユーザー",
      authorAvatar: null,
      experienceDate: "2025-01-03",
      createdAt: "2025-01-04T10:30:00Z",
      helpfulCount: 2,
    },
  ];

  const rentals = [
    {
      id: "rental_001",
      deviceId: "device_001",
      userId: "user_004",
      startDate: "2025-01-12",
      endDate: "2025-01-14",
      status: "approved",
      pickupMethod: "配送",
      totalCost: 5600,
      createdAt: "2025-01-10T09:00:00Z",
    },
    {
      id: "rental_002",
      deviceId: "device_002",
      userId: "user_003",
      startDate: "2024-12-18",
      endDate: "2024-12-21",
      status: "returned",
      pickupMethod: "対面",
      totalCost: 12600,
      createdAt: "2024-12-15T11:20:00Z",
    },
    {
      id: "rental_003",
      deviceId: "device_004",
      userId: "user_005",
      startDate: "2025-01-06",
      endDate: "2025-01-09",
      status: "active",
      pickupMethod: "配送",
      totalCost: 6600,
      createdAt: "2025-01-03T08:45:00Z",
    },
    {
      id: "rental_004",
      deviceId: "device_005",
      userId: "user_001",
      startDate: "2025-01-03",
      endDate: "2025-01-05",
      status: "returned",
      pickupMethod: "対面",
      totalCost: 5000,
      createdAt: "2024-12-31T18:40:00Z",
    },
    {
      id: "rental_005",
      deviceId: "device_007",
      userId: "user_002",
      startDate: "2025-01-08",
      endDate: "2025-01-11",
      status: "approved",
      pickupMethod: "対面",
      totalCost: 14400,
      createdAt: "2025-01-05T10:10:00Z",
    },
    {
      id: "rental_006",
      deviceId: "device_010",
      userId: "user_004",
      startDate: "2025-01-07",
      endDate: "2025-01-09",
      status: "returned",
      pickupMethod: "配送",
      totalCost: 6400,
      createdAt: "2025-01-03T14:30:00Z",
    },
    {
      id: "rental_007",
      deviceId: "device_011",
      userId: "user_003",
      startDate: "2025-01-10",
      endDate: "2025-01-12",
      status: "approved",
      pickupMethod: "対面",
      totalCost: 6000,
      createdAt: "2025-01-08T09:00:00Z",
    },
    {
      id: "rental_008",
      deviceId: "device_013",
      userId: "user_005",
      startDate: "2024-12-26",
      endDate: "2024-12-29",
      status: "returned",
      pickupMethod: "配送",
      totalCost: 10200,
      createdAt: "2024-12-23T13:15:00Z",
    },
    {
      id: "rental_009",
      deviceId: "device_014",
      userId: "user_001",
      startDate: "2025-01-15",
      endDate: "2025-01-18",
      status: "requested",
      pickupMethod: "配送",
      totalCost: 9300,
      createdAt: "2025-01-09T11:05:00Z",
    },
    {
      id: "rental_010",
      deviceId: "device_010",
      userId: "user_002",
      startDate: "2024-12-30",
      endDate: "2025-01-02",
      status: "returned",
      pickupMethod: "配送",
      totalCost: 9600,
      createdAt: "2024-12-27T18:10:00Z",
    },
    {
      id: "rental_011",
      deviceId: "device_009",
      userId: "user_004",
      startDate: "2025-01-20",
      endDate: "2025-01-22",
      status: "approved",
      pickupMethod: "対面",
      totalCost: 7000,
      createdAt: "2025-01-18T10:00:00Z",
    },
    {
      id: "rental_012",
      deviceId: "device_005",
      userId: "user_004",
      startDate: "2025-01-24",
      endDate: "2025-01-26",
      status: "requested",
      pickupMethod: "配送",
      totalCost: 5000,
      createdAt: "2025-01-18T12:30:00Z",
    },
    {
      id: "rental_013",
      deviceId: "device_008",
      userId: "user_002",
      startDate: "2025-01-02",
      endDate: "2025-01-05",
      status: "returned",
      pickupMethod: "対面",
      totalCost: 15600,
      createdAt: "2024-12-29T10:45:00Z",
    },
  ];

  const notifications = [
    {
      id: "notification_001",
      userId: "user_001",
      type: "rental",
      message: "山本 彩 さんから Surface Pro 9 のレンタル申請があります。",
      createdAt: "2025-01-09T11:06:00Z",
      read: false,
    },
    {
      id: "notification_002",
      userId: "user_001",
      type: "review",
      message: "Sony WH-1000XM5 に新しいレビューが投稿されました。",
      createdAt: "2025-01-07T09:26:00Z",
      read: false,
    },
    {
      id: "notification_003",
      userId: "user_001",
      type: "system",
      message: "レンタルガイドラインがアップデートされました。最新の内容を確認してください。",
      createdAt: "2025-01-05T08:00:00Z",
      read: true,
    },
    {
      id: "notification_004",
      userId: "user_001",
      type: "favorite",
      message: "佐藤 拓海 さんのお気に入りデバイスに Meta Quest 3 が追加されました。",
      createdAt: "2025-01-04T16:45:00Z",
      read: true,
    },
    {
      id: "notification_005",
      userId: "user_001",
      type: "rental",
      message: "Meta Quest 3 の返却が完了しました。状態を確認して評価しましょう。",
      createdAt: "2025-01-02T20:15:00Z",
      read: true,
    },
    {
      id: "notification_006",
      userId: "user_001",
      type: "reminder",
      message: "週末に向けて新しいデバイスを登録してみませんか？",
      createdAt: "2025-01-01T09:00:00Z",
      read: true,
    },
  ];

  const favorites = [
    {
      userId: "user_001",
      deviceIds: ["device_001", "device_010", "device_013"],
    },
    {
      userId: "user_002",
      deviceIds: ["device_001", "device_005", "device_012"],
    },
    {
      userId: "user_003",
      deviceIds: ["device_007", "device_008"],
    },
  ];

  return {
    users,
    devices,
    reviews,
    rentals,
    notifications,
    favorites,
  };
};

const hydrateStateFromStorage = () => {
  AppState.users = Storage.read(StorageKeys.users, []);
  AppState.devices = Storage.read(StorageKeys.devices, []);
  AppState.reviews = Storage.read(StorageKeys.reviews, []);
  AppState.rentals = Storage.read(StorageKeys.rentals, []);
  AppState.notifications = Storage.read(StorageKeys.notifications, []);
  AppState.favorites = Storage.read(StorageKeys.favorites, []);

  if (!AppState.activeUserId && AppState.users.length > 0) {
    AppState.activeUserId = AppState.users[0].id;
  }

  const priceMax =
    AppState.devices.reduce((max, device) => Math.max(max, device.pricePerDay), 0) || 10000;
  AppState.filters.maxPrice = priceMax;

  return priceMax;
};

const seedData = () => {
  const lastVersion = Storage.read(StorageKeys.lastSeedVersion, null);
  const hasSeed =
    Storage.read(StorageKeys.devices)?.length &&
    Storage.read(StorageKeys.users)?.length;

  if (lastVersion === SEED_VERSION && hasSeed) {
    const priceMax = hydrateStateFromStorage();
    const priceRange = qs("#priceRange");
    if (priceRange) {
      priceRange.max = `${priceMax}`;
      priceRange.value = `${priceMax}`;
      qs("#priceRangeValue").textContent = formatCurrency(priceMax);
    }
    return;
  }

  const seed = createSeedData();
  Storage.write(StorageKeys.users, seed.users);
  Storage.write(StorageKeys.devices, seed.devices);
  Storage.write(StorageKeys.reviews, seed.reviews);
  Storage.write(StorageKeys.rentals, seed.rentals);
  Storage.write(StorageKeys.notifications, seed.notifications);
  Storage.write(StorageKeys.favorites, seed.favorites);
  Storage.write(StorageKeys.lastSeedVersion, SEED_VERSION);

  const priceMax = hydrateStateFromStorage();
  const priceRange = qs("#priceRange");
  if (priceRange) {
    priceRange.max = `${priceMax}`;
    priceRange.value = `${priceMax}`;
    qs("#priceRangeValue").textContent = formatCurrency(priceMax);
  }
};

const getActiveUser = () =>
  AppState.users.find((user) => user.id === AppState.activeUserId) ?? null;

const getFavoritesForUser = (userId) =>
  AppState.favorites.find((entry) => entry.userId === userId) ?? { userId, deviceIds: [] };

const isDeviceFavorited = (deviceId) => {
  const favorites = getFavoritesForUser(AppState.activeUserId);
  return favorites.deviceIds.includes(deviceId);
};

const getDeviceById = (deviceId) =>
  AppState.devices.find((device) => device.id === deviceId) ?? null;

const getReviewsForDevice = (deviceId) =>
  AppState.reviews
    .filter((review) => review.deviceId === deviceId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

const calculateAverageRating = (reviews) => {
  if (!reviews.length) return 0;
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((total / reviews.length) * 10) / 10;
};

const getStatusLabel = (status) => {
  switch (status) {
    case "available":
      return "貸出可能";
    case "unavailable":
      return "貸出中";
    case "maintenance":
      return "メンテナンス中";
    case "approved":
      return "承認済み";
    case "requested":
      return "申請中";
    case "active":
      return "貸出中";
    case "returned":
      return "返却済み";
    case "cancelled":
      return "キャンセル";
    default:
      return status;
  }
};

const buildStatusBadge = (status) => {
  const base = status === "available" ? "status-available" : status === "maintenance" ? "status-maintenance" : "status-unavailable";
  return `<span class="status-badge ${base}">${getStatusLabel(status)}</span>`;
};

const renderStars = (rating) => {
  const rounded = Math.round(rating * 2) / 2;
  const fullStars = Math.floor(rounded);
  const hasHalf = rounded - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);
  return [
    "★".repeat(fullStars),
    hasHalf ? "☆".repeat(0) + "⯨" : "",
    "☆".repeat(emptyStars),
  ]
    .join("")
    .replace("⯨", "☆");
};

const populateCategoryOptions = () => {
  const categoryFilter = qs("#categoryFilter");
  const categoryInput = qs("#deviceCategoryInput");
  if (!categoryFilter || !categoryInput) return;

  const categories = [
    ...new Set(AppState.devices.map((device) => device.category)),
  ];
  categoryFilter.innerHTML = `
    <option value="all">すべて</option>
    ${categories
      .map((category) => `<option value="${category}">${category}</option>`)
      .join("")}
  `;

  categoryInput.innerHTML = DEVICE_CATEGORIES.map(
    (category) => `<option value="${category}">${category}</option>`,
  ).join("");
};

const syncFilterControls = () => {
  const { keyword, category, status, rating, sortOrder, maxPrice } = AppState.filters;
  const searchInput = qs("#deviceSearchInput");
  const categoryFilter = qs("#categoryFilter");
  const statusFilter = qs("#statusFilter");
  const reviewFilter = qs("#reviewFilter");
  const sortSelect = qs("#sortOrder");
  const priceRange = qs("#priceRange");
  const priceOutput = qs("#priceRangeValue");

  if (searchInput && searchInput.value !== keyword) searchInput.value = keyword;
  if (categoryFilter) categoryFilter.value = category;
  if (statusFilter) statusFilter.value = status;
  if (reviewFilter) reviewFilter.value = rating;
  if (sortSelect) sortSelect.value = sortOrder;
  if (priceRange) {
    const maxAttr = Number(priceRange.max) || maxPrice;
    if (maxAttr < maxPrice) {
      priceRange.max = `${maxPrice}`;
    }
    priceRange.value = `${maxPrice}`;
  }
  if (priceOutput) {
    priceOutput.textContent = formatCurrency(maxPrice);
  }
};

const renderProfileSection = () => {
  const user = getActiveUser();
  if (!user) return;
  const profileAvatar = qs("#profileAvatar");
  const profileName = qs("#profileName");
  const profileBio = qs("#profileBio");
  const trustScore = qs("#profileTrustScore");
  const loanCount = qs("#profileLoanCount");
  const averageRating = qs("#profileAverageRating");

  if (profileAvatar) {
    profileAvatar.src = user.avatar;
    profileAvatar.alt = `${user.name}のプロフィール画像`;
  }
  if (profileName) profileName.textContent = user.name;
  if (profileBio) profileBio.textContent = user.bio;
  if (trustScore) trustScore.textContent = `${user.trustScore.toFixed(1)} / 5`;
  if (loanCount) loanCount.textContent = `${user.loanCount}件`;
  if (averageRating) averageRating.textContent = `${user.averageRating.toFixed(1)} / 5`;

  const headerAvatar = qs("#userAvatar");
  const headerName = qs("#userMenuName");
  if (headerAvatar) {
    headerAvatar.src = user.avatar;
    headerAvatar.alt = `${user.name}のアバター`;
  }
  if (headerName) {
    headerName.textContent = user.name;
  }
};

const renderNotificationBadge = () => {
  const badge = qs("#notificationBadge");
  const unread = AppState.notifications.filter(
    (notification) => notification.userId === AppState.activeUserId && !notification.read,
  );
  if (!badge) return;
  if (!unread.length) {
    badge.hidden = true;
  } else {
    badge.hidden = false;
    badge.textContent = unread.length;
  }
};

const getDeviceAggregates = (deviceId) => {
  const reviews = getReviewsForDevice(deviceId);
  const averageRating = calculateAverageRating(reviews);
  return {
    reviewCount: reviews.length,
    averageRating,
  };
};

const applyDeviceFilters = () => {
  const { keyword, category, status, maxPrice, rating, sortOrder } = AppState.filters;
  const normalizedKeyword = keyword.trim().toLowerCase();

  const filtered = AppState.devices.filter((device) => {
    if (device.pricePerDay > maxPrice) return false;
    if (category !== "all" && device.category !== category) return false;
    if (status !== "all" && device.status !== status) return false;

    if (normalizedKeyword) {
      const text = [device.name, device.brand, ...(device.highlights || [])]
        .join(" ")
        .toLowerCase();
      if (!text.includes(normalizedKeyword)) return false;
    }

    if (rating !== "all") {
      const stats = getDeviceAggregates(device.id);
      if (stats.averageRating < Number(rating)) return false;
    }

    return true;
  });

  filtered.sort((a, b) => {
    switch (sortOrder) {
      case "rating-desc": {
        const statsA = getDeviceAggregates(a.id);
        const statsB = getDeviceAggregates(b.id);
        if (statsB.averageRating === statsA.averageRating) {
          return statsB.reviewCount - statsA.reviewCount;
        }
        return statsB.averageRating - statsA.averageRating;
      }
      case "price-asc":
        return a.pricePerDay - b.pricePerDay;
      case "price-desc":
        return b.pricePerDay - a.pricePerDay;
      case "newest":
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  return filtered;
};

const renderDeviceTable = () => {
  const wrapper = qs("#deviceTableWrapper");
  if (!wrapper) return;

  const devices = applyDeviceFilters();

  if (!devices.length) {
    wrapper.innerHTML = `
      <div class="empty-state">
        <p>条件に一致するデバイスが見つかりませんでした。フィルタ条件を調整してください。</p>
      </div>
    `;
    return;
  }

  const rows = devices
    .map((device) => {
      const stats = getDeviceAggregates(device.id);
      const reviewsText = stats.reviewCount
        ? `${renderStars(stats.averageRating)} <span class="review-count">(${stats.reviewCount}件)</span>`
        : "レビューなし";

      const highlights = (device.highlights || [])
        .map((point) => `<li>${point}</li>`)
        .join("");

      const purchaseLink = device.purchaseLinks
        ? Object.entries(device.purchaseLinks)
            .map(([key, url]) => {
              const label = key === "rakuten" ? "楽天で購入" : key === "amazon" ? "Amazonで購入" : "購入";
              return `<a class="text-button" href="${url}" target="_blank" rel="noopener noreferrer"> ${label}</a>`;
            })
            .join("")
        : "";

      return `
        <tr data-device-id="${device.id}">
          <td>
            <img src="${device.image}" alt="${device.name}" width="120" height="90" loading="lazy">
          </td>
          <td>
            <div class="device-name">${device.name}</div>
            <div class="device-brand">${device.brand}</div>
          </td>
          <td><span class="category-tag">${device.category}</span></td>
          <td>${formatCurrency(device.pricePerDay)}</td>
          <td>${buildStatusBadge(device.status)}</td>
          <td>
            <ul>${highlights}</ul>
          </td>
          <td>
            <div class="rating-stars" aria-label="平均評価 ${stats.averageRating} / 5">
              ${reviewsText}
            </div>
          </td>
          <td class="action-buttons">
            <button class="secondary-button" data-action="view-device" data-device-id="${device.id}">詳細を見る</button>
            <button class="primary-button" data-action="start-rental" data-device-id="${device.id}">レンタルする</button>
            ${purchaseLink ? `<div class="purchase-links">${purchaseLink}</div>` : ""}
          </td>
        </tr>
      `;
    })
    .join("");

  wrapper.innerHTML = `
    <table class="device-table">
      <thead>
        <tr>
          <th scope="col">デバイス画像</th>
          <th scope="col">デバイス名</th>
          <th scope="col">カテゴリー</th>
          <th scope="col">1日レンタル料金</th>
          <th scope="col">利用可能状況</th>
          <th scope="col">おすすめポイント</th>
          <th scope="col">平均評価</th>
          <th scope="col">アクション</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
};

const renderReviewStats = (deviceId) => {
  const container = qs("#reviewStats");
  const summary = qs("#reviewSummary");
  if (!container || !summary) return;

  const reviews = getReviewsForDevice(deviceId);
  if (!reviews.length) {
    container.innerHTML = `<p>まだレビューがありません。</p>`;
    summary.textContent = "最初のレビューを投稿してみましょう！";
    return;
  }

  const average = calculateAverageRating(reviews);
  const counts = [1, 2, 3, 4, 5].map((rating) =>
    reviews.filter((review) => review.rating === rating).length,
  );
  const total = reviews.length;

  summary.textContent = `平均 ${average.toFixed(1)} / 5 ・ ${total}件のレビュー`;

  container.innerHTML = `
    <div>
      <div class="review-summary-value">${average.toFixed(1)}</div>
      <div class="rating-stars" aria-hidden="true">${renderStars(average)}</div>
      <div class="review-summary-text">${total}件のレビュー</div>
    </div>
    <div class="review-breakdown">
      ${counts
        .map((count, index) => {
          const star = 5 - index;
          const ratio = total ? Math.round((count / total) * 100) : 0;
          return `
            <div class="review-breakdown-row">
              <span>${star}★</span>
              <div class="review-breakdown-bar"><span style="width:${ratio}%"></span></div>
              <span>${count}</span>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
};

const renderReviewList = (deviceId) => {
  const list = qs("#reviewList");
  if (!list) return;
  const reviews = getReviewsForDevice(deviceId);

  if (!reviews.length) {
    list.innerHTML = `<p>まだレビューがありません。</p>`;
    return;
  }

  const filtered = (() => {
    const { rating, sort } = AppState.reviewFilters;
    let subset = reviews.slice();
    if (rating !== "all") {
      const minRating = Number(rating);
      subset = subset.filter((review) => review.rating >= minRating);
    }
    subset.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "highest":
          return b.rating - a.rating;
        case "lowest":
          return a.rating - b.rating;
        case "newest":
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
    return subset;
  })();

  list.innerHTML = filtered
    .map(
      (review) => `
        <article class="review-card" data-review-id="${review.id}">
          <header class="review-card-header">
            <div class="review-meta">
              <div class="author">${review.authorName || "匿名ユーザー"}</div>
              <div class="rating-stars" aria-label="評価 ${review.rating} / 5">${renderStars(review.rating)}</div>
            </div>
            <div class="review-meta">
              <span class="date">${formatRelativeTime(review.createdAt)}</span>
              <span class="date">体験日: ${review.experienceDate}</span>
            </div>
          </header>
          <h4>${review.title}</h4>
          <div class="review-body">${review.body}</div>
          <footer class="review-actions">
            <button class="like-button" data-review-id="${review.id}">
              <span class="material-icon" aria-hidden="true">thumb_up</span>
              参考になった (${review.helpfulCount ?? 0})
            </button>
          </footer>
        </article>
      `,
    )
    .join("");
};

const renderRentalHistory = (deviceId) => {
  const container = qs("#rentalHistory");
  if (!container) return;
  const history = AppState.rentals
    .filter((rental) => rental.deviceId === deviceId)
    .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));

  if (!history.length) {
    container.innerHTML = "<p>まだレンタル履歴がありません。</p>";
    return;
  }

  container.innerHTML = history
    .map(
      (rental) => `
        <div class="rental-history-item">
          <div><strong>${rental.startDate}</strong> 〜 <strong>${rental.endDate}</strong></div>
          <div>ステータス: <span class="rental-status">${getStatusLabel(rental.status)}</span></div>
          <div>受け取り: ${rental.pickupMethod}</div>
          <div>合計: ${formatCurrency(rental.totalCost)}</div>
        </div>
      `,
    )
    .join("");
};

const renderPurchaseLinks = (purchaseLinks) => {
  if (!purchaseLinks) return "リンクなし";
  return Object.entries(purchaseLinks)
    .map(([key, url]) => {
      const label = key === "rakuten" ? "楽天で購入" : key === "amazon" ? "Amazonで購入" : "購入リンク";
      return `<a class="secondary-button" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    })
    .join(" ");
};

const renderDeviceDetail = (deviceId = AppState.activeDeviceId) => {
  const section = qs("#deviceDetailSection");
  if (!section) return;

  if (!deviceId || !getDeviceById(deviceId)) {
    section.classList.add("hidden");
    return;
  }

  AppState.activeDeviceId = deviceId;

  const device = getDeviceById(deviceId);
  const owner = AppState.users.find((user) => user.id === device.ownerId);
  const stats = getDeviceAggregates(deviceId);

  qs("#deviceDetailTitle").textContent = device.name;
  qs("#deviceDetailSubtitle").textContent = `${device.brand} / 提供者: ${owner?.name ?? "不明"}`;
  qs("#detailCategory").innerHTML = `<span class="category-tag">${device.category}</span>`;
  qs("#detailPrice").textContent = `${formatCurrency(device.pricePerDay)} / 日`;
  qs("#detailStatus").innerHTML = buildStatusBadge(device.status);
  qs("#detailHighlights").innerHTML = `<ul>${device.highlights
    .map((point) => `<li>${point}</li>`)
    .join("")}</ul>`;
  qs("#detailPurchaseLinks").innerHTML = renderPurchaseLinks(device.purchaseLinks);

  const gallery = qs("#deviceGallery");
  if (gallery) {
    const images = [device.image, ...(device.gallery || [])].filter(Boolean);
    gallery.innerHTML = images
      .map((src) => `<img src="${src}" alt="${device.name}" loading="lazy">`)
      .join("");
  }

  const favoriteButton = qs("#toggleFavoriteButton");
  if (favoriteButton) {
    const favorited = isDeviceFavorited(deviceId);
    favoriteButton.classList.toggle("is-active", favorited);
    favoriteButton.innerHTML = `
      <span class="material-icon" aria-hidden="true">${favorited ? "favorite" : "favorite_border"}</span>
      ${favorited ? "お気に入りに追加済み" : "お気に入りに追加"}
    `;
  }

  const reviewFilterSelect = qs("#reviewFilterSelect");
  const reviewSortSelect = qs("#reviewSortSelect");
  if (reviewFilterSelect) {
    reviewFilterSelect.value = AppState.reviewFilters.rating;
  }
  if (reviewSortSelect) {
    reviewSortSelect.value = AppState.reviewFilters.sort;
  }

  renderReviewStats(deviceId);
  renderReviewList(deviceId);
  renderRentalHistory(deviceId);

  const rentalFormEl = qs("#rentalForm");
  if (rentalFormEl) {
    rentalFormEl.reset();
  }
  updateRentalSummary();

  const summary = qs("#reviewSummary");
  if (summary) {
    summary.textContent = stats.reviewCount
      ? `平均 ${stats.averageRating.toFixed(1)} / 5 ・ ${stats.reviewCount}件のレビュー`
      : "まだレビューがありません";
  }

  section.classList.remove("hidden");
};

const renderDashboard = () => {
  const rentalContainer = qs("#dashboardRentals");
  const notificationContainer = qs("#dashboardNotifications");
  const popularContainer = qs("#popularDevices");

  if (rentalContainer) {
    const upcoming = AppState.rentals
      .filter((rental) => rental.status === "approved" || rental.status === "requested" || rental.status === "active")
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .slice(0, 5);
    rentalContainer.innerHTML = upcoming.length
      ? upcoming
          .map((rental) => {
            const device = getDeviceById(rental.deviceId);
            return `
              <div class="dashboard-item">
                <div>
                  <div><strong>${device?.name ?? "デバイス"}</strong></div>
                  <div>${rental.startDate} 〜 ${rental.endDate}</div>
                </div>
                <span class="status-pill ${rental.status}">${getStatusLabel(rental.status)}</span>
              </div>
            `;
          })
          .join("")
      : "<p>現在進行中のレンタルはありません。</p>";
  }

  if (notificationContainer) {
    const notifications = AppState.notifications
      .filter((notification) => notification.userId === AppState.activeUserId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 4);
    notificationContainer.innerHTML = notifications.length
      ? notifications
          .map(
            (notification) => `
              <div class="notification" data-notification-id="${notification.id}">
                <div>${notification.message}</div>
                <div class="date">${formatRelativeTime(notification.createdAt)}</div>
              </div>
            `,
          )
          .join("")
      : "<p>新しい通知はありません。</p>";
  }

  if (popularContainer) {
    const ranked = AppState.devices
      .map((device) => {
        const stats = getDeviceAggregates(device.id);
        const favoriteCount = AppState.favorites.filter((entry) =>
          entry.deviceIds.includes(device.id),
        ).length;
        return {
          device,
          stats,
          favoriteCount,
        };
      })
      .sort((a, b) => {
        if (b.stats.averageRating === a.stats.averageRating) {
          if (b.stats.reviewCount === a.stats.reviewCount) {
            return b.favoriteCount - a.favoriteCount;
          }
          return b.stats.reviewCount - a.stats.reviewCount;
        }
        return b.stats.averageRating - a.stats.averageRating;
      })
      .slice(0, 3);

    popularContainer.innerHTML = ranked.length
      ? ranked
          .map(
            ({ device, stats, favoriteCount }) => `
              <div class="dashboard-item">
                <div>
                  <div><strong>${device.name}</strong></div>
                  <div class="rating-stars">${renderStars(stats.averageRating)} (${stats.reviewCount}件)</div>
                </div>
                <div>お気に入り ${favoriteCount}件</div>
              </div>
            `,
          )
          .join("")
      : "<p>人気デバイス情報がありません。</p>";
  }
};

const renderFavorites = () => {
  const container = qs("#favoriteDevices");
  if (!container) return;

  const favorites = getFavoritesForUser(AppState.activeUserId);
  if (!favorites.deviceIds.length) {
    container.innerHTML = "<p>お気に入りに追加されたデバイスはありません。</p>";
    return;
  }

  container.innerHTML = favorites.deviceIds
    .map((deviceId) => {
      const device = getDeviceById(deviceId);
      if (!device) return "";
      const stats = getDeviceAggregates(device.id);
      return `
        <article class="device-card">
          <img src="${device.image}" alt="${device.name}" loading="lazy">
          <div class="device-card-content">
            <span class="category-tag">${device.category}</span>
            <h3>${device.name}</h3>
            <p>${device.brand}</p>
            <div class="price-highlight">${formatCurrency(device.pricePerDay)} / 日</div>
            <div class="rating-stars">${renderStars(stats.averageRating)} (${stats.reviewCount}件)</div>
            <div class="status-pill ${device.status}">${getStatusLabel(device.status)}</div>
            <div class="action-buttons">
              <button class="secondary-button" data-action="view-device" data-device-id="${device.id}">詳細を見る</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
};

const renderApp = () => {
  renderProfileSection();
  renderNotificationBadge();
  populateCategoryOptions();
  syncFilterControls();
  renderDeviceTable();
  renderFavorites();
  renderDashboard();
  if (AppState.activeDeviceId) {
    renderDeviceDetail(AppState.activeDeviceId);
  }
};

const getMaxDevicePrice = () =>
  AppState.devices.reduce((max, device) => Math.max(max, device.pricePerDay), 0) || 10000;

const persistUsers = () => Storage.write(StorageKeys.users, AppState.users);
const persistDevices = () => Storage.write(StorageKeys.devices, AppState.devices);
const persistReviews = () => Storage.write(StorageKeys.reviews, AppState.reviews);
const persistRentals = () => Storage.write(StorageKeys.rentals, AppState.rentals);
const persistFavorites = () => Storage.write(StorageKeys.favorites, AppState.favorites);
const persistNotifications = () =>
  Storage.write(StorageKeys.notifications, AppState.notifications);

const generateId = (prefix) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(16).slice(2, 6)}`;

const openDialog = (dialog) => {
  if (dialog && typeof dialog.showModal === "function" && !dialog.open) {
    dialog.showModal();
  }
};

const closeDialog = (dialog) => {
  if (dialog && dialog.open) {
    dialog.close();
  }
};

const updateDeviceFilters = (changes = {}) => {
  AppState.filters = {
    ...AppState.filters,
    ...changes,
  };
  renderDeviceTable();
  syncFilterControls();
};

const resetFilters = () => {
  updateDeviceFilters({
    keyword: "",
    category: "all",
    status: "all",
    rating: "all",
    sortOrder: "newest",
    maxPrice: getMaxDevicePrice(),
  });
};

const handleDeviceSearchInput = (event) => {
  updateDeviceFilters({ keyword: event.target.value });
};

const handleCategoryChange = (event) => {
  updateDeviceFilters({ category: event.target.value });
};

const handleStatusChange = (event) => {
  updateDeviceFilters({ status: event.target.value });
};

const handleRatingFilterChange = (event) => {
  updateDeviceFilters({ rating: event.target.value });
};

const handleSortChange = (event) => {
  updateDeviceFilters({ sortOrder: event.target.value });
};

const handlePriceRangeInput = (event) => {
  const price = Number(event.target.value);
  AppState.filters.maxPrice = price;
  const output = qs("#priceRangeValue");
  if (output) {
    output.textContent = formatCurrency(price);
  }
  renderDeviceTable();
};

const deviceForm = qs("#deviceForm");
const deviceModal = qs("#deviceModal");
const reviewModal = qs("#reviewModal");
const reviewForm = qs("#reviewForm");
const confirmModal = qs("#confirmModal");
const confirmForm = qs("#confirmForm");
let pendingConfirmAction = null;

const populateDeviceForm = (device = null) => {
  if (!deviceForm) return;
  deviceForm.reset();
  deviceForm.dataset.mode = device ? "edit" : "create";
  deviceForm.dataset.deviceId = device?.id ?? "";
  const defaults = device ?? {
    name: "",
    brand: "",
    category: DEVICE_CATEGORIES[0],
    pricePerDay: getMaxDevicePrice(),
    status: "available",
    image: "",
    highlights: [],
    purchaseLinks: {},
  };
  qs("#deviceNameInput").value = defaults.name;
  qs("#deviceBrandInput").value = defaults.brand;
  qs("#deviceCategoryInput").value = defaults.category;
  qs("#devicePriceInput").value = defaults.pricePerDay ?? 0;
  qs("#deviceStatusInput").value = defaults.status;
  qs("#deviceImageInput").value = defaults.image ?? "";
  qs("#deviceHighlightsInput").value = (defaults.highlights || []).join("\n");
  qs("#purchaseLinkRakutenInput").value = defaults.purchaseLinks?.rakuten ?? "";
  qs("#purchaseLinkAmazonInput").value = defaults.purchaseLinks?.amazon ?? "";
  const feedback = qs("#deviceFormFeedback");
  if (feedback) feedback.textContent = "";
};

const collectDeviceFormData = () => {
  const highlightsRaw = qs("#deviceHighlightsInput").value;
  const highlights = highlightsRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const purchaseLinks = {};
  const rakuten = qs("#purchaseLinkRakutenInput").value.trim();
  const amazon = qs("#purchaseLinkAmazonInput").value.trim();
  if (rakuten) purchaseLinks.rakuten = rakuten;
  if (amazon) purchaseLinks.amazon = amazon;

  return {
    name: qs("#deviceNameInput").value.trim(),
    brand: qs("#deviceBrandInput").value.trim(),
    category: qs("#deviceCategoryInput").value,
    pricePerDay: Number(qs("#devicePriceInput").value),
    status: qs("#deviceStatusInput").value,
    image: qs("#deviceImageInput").value.trim() || "https://placehold.co/600x400?text=Device",
    highlights,
    purchaseLinks: Object.keys(purchaseLinks).length ? purchaseLinks : null,
  };
};

const handleDeviceFormSubmit = (event) => {
  event.preventDefault();
  if (!deviceForm.reportValidity()) return;

  const data = collectDeviceFormData();
  const feedback = qs("#deviceFormFeedback");
  if (feedback) feedback.textContent = "";

  if (!data.highlights.length) {
    if (feedback) feedback.textContent = "おすすめポイントを1つ以上入力してください。";
    return;
  }

  const mode = deviceForm.dataset.mode ?? "create";
  if (mode === "edit") {
    const deviceId = deviceForm.dataset.deviceId;
    const existing = getDeviceById(deviceId);
    if (!existing) {
      Toast.show("デバイスが見つかりませんでした。", "danger");
      return;
    }
    Object.assign(existing, data);
    persistDevices();
    Toast.show("デバイス情報を更新しました。", "success");
    renderApp();
    renderDeviceDetail(deviceId);
  } else {
    const newDevice = {
      id: generateId("device"),
      ownerId: AppState.activeUserId,
      createdAt: new Date().toISOString().slice(0, 10),
      gallery: [],
      ...data,
    };
    AppState.devices.unshift(newDevice);
    persistDevices();
    const maxPrice = getMaxDevicePrice();
    AppState.filters.maxPrice = Math.max(AppState.filters.maxPrice, maxPrice);
    AppState.activeDeviceId = newDevice.id;
    Toast.show("デバイスを追加しました。", "success");
    renderApp();
    renderDeviceDetail(newDevice.id);
  }

  closeDialog(deviceModal);
};

const openDeviceModal = (mode = "create", deviceId = null) => {
  if (mode === "edit" && deviceId) {
    const device = getDeviceById(deviceId);
    populateDeviceForm(device);
  } else {
    populateDeviceForm(null);
  }
  openDialog(deviceModal);
};

const setReviewRating = (value) => {
  const ratingInput = qs("#reviewRatingInput");
  const starButtons = qsa(".review-star-button");
  if (!ratingInput) return;
  ratingInput.value = value;
  starButtons.forEach((button) => {
    const starValue = Number(button.dataset.value);
    button.classList.toggle("active", starValue <= value);
  });
};

const setupReviewStars = () => {
  const starContainer = qs("#reviewStars");
  if (!starContainer) return;
  starContainer.innerHTML = "";
  for (let i = 1; i <= 5; i += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "review-star-button";
    button.dataset.value = String(i);
    button.setAttribute("aria-label", `星 ${i}`);
    button.textContent = "★";
    button.addEventListener("click", () => setReviewRating(i));
    starContainer.appendChild(button);
  }
  setReviewRating(5);
};

const openReviewModal = () => {
  if (!AppState.activeDeviceId) {
    Toast.show("先にデバイスを選択してください。", "danger");
    return;
  }
  if (!reviewForm) return;
  reviewForm.reset();
  reviewForm.dataset.deviceId = AppState.activeDeviceId;
  const today = new Date().toISOString().slice(0, 10);
  qs("#reviewDateInput").value = today;
  setReviewRating(5);
  const feedback = qs("#reviewFormFeedback");
  if (feedback) feedback.textContent = "";
  openDialog(reviewModal);
};

const handleReviewFormSubmit = (event) => {
  event.preventDefault();
  if (!reviewForm.reportValidity()) return;

  const deviceId = reviewForm.dataset.deviceId;
  if (!deviceId) {
    Toast.show("対象デバイスが不明です。", "danger");
    return;
  }

  const rating = Number(qs("#reviewRatingInput").value);
  if (!rating) {
    const feedback = qs("#reviewFormFeedback");
    if (feedback) feedback.textContent = "評価を選択してください。";
    return;
  }

  const newReview = {
    id: generateId("review"),
    deviceId,
    rating,
    title: qs("#reviewTitleInput").value.trim(),
    body: qs("#reviewBodyInput").value.trim(),
    authorName: qs("#reviewAuthorInput").value.trim() || "匿名ユーザー",
    authorAvatar: null,
    experienceDate: qs("#reviewDateInput").value,
    createdAt: new Date().toISOString(),
    helpfulCount: 0,
  };

  AppState.reviews.push(newReview);
  persistReviews();
  Toast.show("レビューを投稿しました。", "success");
  renderReviewStats(deviceId);
  renderReviewList(deviceId);
  renderDeviceTable();
  renderDashboard();
  closeDialog(reviewModal);
};

const updateReviewFilters = (changes = {}) => {
  AppState.reviewFilters = {
    ...AppState.reviewFilters,
    ...changes,
  };
  if (AppState.activeDeviceId) {
    renderReviewList(AppState.activeDeviceId);
  }
};

const handleReviewFilterChange = (event) => {
  updateReviewFilters({ rating: event.target.value });
};

const handleReviewSortChange = (event) => {
  updateReviewFilters({ sort: event.target.value });
};

const handleReviewHelpfulClick = (event) => {
  const button = event.target.closest(".like-button");
  if (!button) return;
  const reviewId = button.dataset.reviewId;
  const review = AppState.reviews.find((item) => item.id === reviewId);
  if (!review) return;
  review.helpfulCount = (review.helpfulCount ?? 0) + 1;
  persistReviews();
  button.innerHTML = `
    <span class="material-icon" aria-hidden="true">thumb_up</span>
    参考になった (${review.helpfulCount})
  `;
};

const setActiveDevice = (deviceId, focusRental = false) => {
  AppState.activeDeviceId = deviceId;
  renderDeviceDetail(deviceId);
  const detailSection = qs("#deviceDetailSection");
  if (detailSection) {
    detailSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (focusRental) {
    qs("#rentalStart")?.focus();
  }
};

const handleDeviceTableClick = (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, deviceId } = button.dataset;
  if (!deviceId) return;

  switch (action) {
    case "view-device":
      setActiveDevice(deviceId, false);
      break;
    case "start-rental":
      setActiveDevice(deviceId, true);
      break;
    default:
      break;
  }
};

const handleFavoriteToggle = () => {
  const deviceId = AppState.activeDeviceId;
  if (!deviceId) return;
  const entry = getFavoritesForUser(AppState.activeUserId);
  if (!entry.deviceIds) entry.deviceIds = [];
  const index = entry.deviceIds.indexOf(deviceId);
  if (index >= 0) {
    entry.deviceIds.splice(index, 1);
    Toast.show("お気に入りから削除しました。");
  } else {
    entry.deviceIds.push(deviceId);
    Toast.show("お気に入りに追加しました。", "success");
  }
  if (!AppState.favorites.find((fav) => fav.userId === entry.userId)) {
    AppState.favorites.push(entry);
  }
  persistFavorites();
  renderFavorites();
  renderDeviceDetail(deviceId);
  renderDashboard();
};

const removeDevice = (deviceId) => {
  const deviceIndex = AppState.devices.findIndex((device) => device.id === deviceId);
  if (deviceIndex < 0) return;
  AppState.devices.splice(deviceIndex, 1);
  AppState.reviews = AppState.reviews.filter((review) => review.deviceId !== deviceId);
  AppState.rentals = AppState.rentals.filter((rental) => rental.deviceId !== deviceId);
  AppState.favorites.forEach((entry) => {
    entry.deviceIds = entry.deviceIds.filter((id) => id !== deviceId);
  });
  AppState.activeDeviceId = null;
  persistDevices();
  persistReviews();
  persistRentals();
  persistFavorites();
  Toast.show("デバイスを削除しました。", "success");
  renderApp();
  renderDeviceDetail(null);
};

const openConfirm = (message, action) => {
  const messageEl = qs("#confirmMessage");
  if (messageEl) {
    messageEl.textContent = message;
  }
  pendingConfirmAction = action;
  openDialog(confirmModal);
};

const handleConfirmSubmit = (event) => {
  event.preventDefault();
  if (pendingConfirmAction) {
    pendingConfirmAction();
  }
  pendingConfirmAction = null;
  closeDialog(confirmModal);
};

const handleConfirmCancel = () => {
  pendingConfirmAction = null;
  closeDialog(confirmModal);
};

const formatRentalTotal = (deviceId, start, end) => {
  const device = getDeviceById(deviceId);
  if (!device || !start || !end) return "";
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) return "";
  if (endDate < startDate) return "終了日は開始日以降を選択してください";
  const diffTime = endDate - startDate;
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  const totalCost = device.pricePerDay * days;
  return `${days}日間 ・ 合計 ${formatCurrency(totalCost)}`;
};

const updateRentalSummary = () => {
  const total = qs("#rentalTotal");
  if (!total) return;
  const deviceId = AppState.activeDeviceId;
  if (!deviceId) {
    total.textContent = "";
    return;
  }
  const start = qs("#rentalStart").value;
  const end = qs("#rentalEnd").value;
  const info = formatRentalTotal(deviceId, start, end);
  total.textContent = info || `1日料金: ${formatCurrency(getDeviceById(deviceId).pricePerDay)}`;
};

const handleRentalFieldChange = () => {
  updateRentalSummary();
};

const handleRentalSubmit = (event) => {
  event.preventDefault();
  if (!AppState.activeDeviceId) {
    Toast.show("先にデバイスを選択してください。", "danger");
    return;
  }
  const start = qs("#rentalStart").value;
  const end = qs("#rentalEnd").value;
  if (!start || !end) {
    Toast.show("開始日と終了日を入力してください。", "danger");
    return;
  }
  const device = getDeviceById(AppState.activeDeviceId);
  const info = formatRentalTotal(device.id, start, end);
  if (!info || info.includes("終了日")) {
    Toast.show("日付の指定を確認してください。", "danger");
    return;
  }
  const days = info.match(/(\d+)日間/);
  const dayCount = days ? Number(days[1]) : 1;
  const totalCost = device.pricePerDay * dayCount;
  const newRental = {
    id: generateId("rental"),
    deviceId: device.id,
    userId: AppState.activeUserId,
    startDate: start,
    endDate: end,
    status: "requested",
    pickupMethod: qs("#pickupMethod").value,
    totalCost,
    createdAt: new Date().toISOString(),
    memo: qs("#rentalMemo").value.trim(),
  };
  AppState.rentals.push(newRental);
  persistRentals();
  AppState.notifications.unshift({
    id: generateId("notification"),
    userId: AppState.activeUserId,
    type: "rental",
    message: `${device.name} のレンタル申請が追加されました。`,
    createdAt: new Date().toISOString(),
    read: false,
  });
  persistNotifications();
  Toast.show("レンタル申請を登録しました。", "success");
  qs("#rentalForm").reset();
  updateRentalSummary();
  renderDashboard();
  renderRentalHistory(device.id);
  renderNotificationBadge();
};

const handleBackToCatalog = () => {
  AppState.activeDeviceId = null;
  const detailSection = qs("#deviceDetailSection");
  if (detailSection) detailSection.classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const handleResetFiltersClick = () => {
  resetFilters();
};

const handleAddDeviceClick = () => {
  openDeviceModal("create");
};

const handleEditDeviceClick = () => {
  if (!AppState.activeDeviceId) {
    Toast.show("編集するデバイスを選択してください。", "danger");
    return;
  }
  openDeviceModal("edit", AppState.activeDeviceId);
};

const handleDeleteDeviceClick = () => {
  if (!AppState.activeDeviceId) {
    Toast.show("削除するデバイスを選択してください。", "danger");
    return;
  }
  const device = getDeviceById(AppState.activeDeviceId);
  openConfirm(
    `${device?.name ?? "デバイス"} を削除しますか？レビューやレンタル履歴も削除されます。`,
    () => removeDevice(AppState.activeDeviceId),
  );
};

const handleNotificationButtonClick = () => {
  let updated = false;
  AppState.notifications.forEach((notification) => {
    if (notification.userId === AppState.activeUserId && !notification.read) {
      notification.read = true;
      updated = true;
    }
  });
  if (updated) {
    persistNotifications();
    renderNotificationBadge();
  }
  Toast.show("通知をすべて既読にしました。");
};

const userDropdown = qs("#userDropdown");

const toggleUserMenu = () => {
  if (!userDropdown) return;
  const isHidden = userDropdown.hasAttribute("hidden");
  if (isHidden) {
    userDropdown.removeAttribute("hidden");
    qs("#userMenuButton").setAttribute("aria-expanded", "true");
  } else {
    userDropdown.setAttribute("hidden", "");
    qs("#userMenuButton").setAttribute("aria-expanded", "false");
  }
};

const closeUserMenu = () => {
  if (!userDropdown) return;
  userDropdown.setAttribute("hidden", "");
  qs("#userMenuButton").setAttribute("aria-expanded", "false");
};

const handleUserMenuAction = (event) => {
  const action = event.target.dataset.action;
  if (!action) return;
  closeUserMenu();
  switch (action) {
    case "view-profile": {
      qs("#profileSection")?.scrollIntoView({ behavior: "smooth", block: "start" });
      break;
    }
    case "logout":
      Toast.show("デモ環境ではログアウトを提供していません。", "danger");
      break;
    default:
      break;
  }
};

const handleEditProfile = () => {
  const user = getActiveUser();
  if (!user) return;
  const newBio = window.prompt("自己紹介を編集", user.bio);
  if (typeof newBio === "string") {
    user.bio = newBio.trim();
    persistUsers();
    renderProfileSection();
    Toast.show("プロフィールを更新しました。", "success");
  }
};

const handleChangeAvatar = () => {
  const user = getActiveUser();
  if (!user) return;
  const newUrl = window.prompt("新しいアバター画像のURLを入力してください", user.avatar);
  if (typeof newUrl === "string" && newUrl.trim()) {
    user.avatar = newUrl.trim();
    persistUsers();
    renderProfileSection();
    Toast.show("アバターを更新しました。", "success");
  }
};

const setupEventHandlers = () => {
  qs("#deviceSearchInput")?.addEventListener("input", handleDeviceSearchInput);
  qs("#categoryFilter")?.addEventListener("change", handleCategoryChange);
  qs("#statusFilter")?.addEventListener("change", handleStatusChange);
  qs("#reviewFilter")?.addEventListener("change", handleRatingFilterChange);
  qs("#sortOrder")?.addEventListener("change", handleSortChange);
  qs("#priceRange")?.addEventListener("input", handlePriceRangeInput);
  qs("#resetFiltersButton")?.addEventListener("click", handleResetFiltersClick);
  qs("#addDeviceButton")?.addEventListener("click", handleAddDeviceClick);
  qs("#editDeviceButton")?.addEventListener("click", handleEditDeviceClick);
  qs("#deleteDeviceButton")?.addEventListener("click", handleDeleteDeviceClick);
  qs("#backToCatalogButton")?.addEventListener("click", handleBackToCatalog);
  qs("#toggleFavoriteButton")?.addEventListener("click", handleFavoriteToggle);
  qs("#openReviewModalButton")?.addEventListener("click", openReviewModal);
  qs("#reviewFilterSelect")?.addEventListener("change", handleReviewFilterChange);
  qs("#reviewSortSelect")?.addEventListener("change", handleReviewSortChange);
  qs("#notificationButton")?.addEventListener("click", handleNotificationButtonClick);
  qs("#userMenuButton")?.addEventListener("click", toggleUserMenu);
  userDropdown?.addEventListener("click", handleUserMenuAction);
  qs("#editProfileButton")?.addEventListener("click", handleEditProfile);
  qs("#changeAvatarButton")?.addEventListener("click", handleChangeAvatar);
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".user-menu") && !event.target.closest(".user-dropdown")) {
      closeUserMenu();
    }
  });

  const reviewList = qs("#reviewList");
  reviewList?.addEventListener("click", handleReviewHelpfulClick);

  const deviceTable = qs("#deviceTableWrapper");
  deviceTable?.addEventListener("click", handleDeviceTableClick);

  qs("#rentalForm")?.addEventListener("submit", handleRentalSubmit);
  qs("#rentalStart")?.addEventListener("change", handleRentalFieldChange);
  qs("#rentalEnd")?.addEventListener("change", handleRentalFieldChange);
  qs("#pickupMethod")?.addEventListener("change", handleRentalFieldChange);

  if (deviceForm) {
    deviceForm.addEventListener("submit", handleDeviceFormSubmit);
  }

  if (confirmForm) {
    confirmForm.addEventListener("submit", handleConfirmSubmit);
  }
  confirmModal?.querySelector("[data-close-modal]")?.addEventListener("click", handleConfirmCancel);

  if (reviewForm) {
    reviewForm.addEventListener("submit", handleReviewFormSubmit);
  }
};

const applyTheme = () => {
  const yearEl = qs("#currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
};

const setupNavigation = () => {
  const sections = {
    catalog: qs("#deviceCatalogSection"),
    dashboard: qs("#dashboardSection"),
    favorites: qs("#favoritesSection"),
  };
  const navLinks = qsa(".nav-link");
  const defaultLink = navLinks.find((link) => link.dataset.view === "catalog");
  if (defaultLink) {
    defaultLink.setAttribute("aria-current", "page");
  }
  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const view = link.dataset.view;
      Object.entries(sections).forEach(([key, section]) => {
        if (!section) return;
        section.classList.toggle("hidden", key !== view);
      });
      navLinks.forEach((nav) => nav.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "page");
      if (view === "catalog") {
        qs("#deviceDetailSection")?.classList.add("hidden");
        qs("#deviceCatalogSection")?.classList.remove("hidden");
      }
    });
  });
};

const setupModals = () => {
  const modals = qsa("dialog.modal");
  modals.forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.close();
      }
    });
    const closeButtons = qsa("[data-close-modal]", modal);
    closeButtons.forEach((button) =>
      button.addEventListener("click", () => modal.close()),
    );
  });
};

const initializeApp = () => {
  applyTheme();
  setupNavigation();
  setupModals();
  setupReviewStars();
  seedData();
  renderApp();
  setupEventHandlers();
  // Additional initialization will be added in later steps.
};

document.addEventListener("DOMContentLoaded", initializeApp);
