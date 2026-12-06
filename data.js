/* ==========================================================================
   医用工学アトラス（Biomedical Engineering Atlas）— Structured Curriculum Data
   ========================================================================== */

window.BME_DATA = {
  chapters: [
    {
      id: "bioelectricity",
      num: "01",
      shortTitle: "生体電気と基礎",
      title: "医用工学の基礎と生体電気現象",
      desc: "医療機器クラス分類、静止膜電位（ネルンストの式）、活動電位とイオンチャネル"
    },
    {
      id: "biosignals",
      num: "02",
      shortTitle: "生体信号と処理",
      title: "生体信号計測とフィルタリング",
      desc: "ECG・EEG・EMG、計装アンプとCMRR、ノッチ／帯域フィルタ、標本化定理"
    },
    {
      id: "sensors",
      num: "03",
      shortTitle: "生体センサ",
      title: "生体計測センサとトランスデューサ",
      desc: "パルスオキシメータ（SpO₂）、観血／非観血血圧計、温度・流量・CO₂センサ"
    },
    {
      id: "imaging",
      num: "04",
      shortTitle: "医用画像工学",
      title: "医用画像診断工学（CT・MRI・US）",
      desc: "CT値（HU）とウィンドウ処理、MRIのT1/T2緩和とk空間、超音波反射とドプラ法"
    },
    {
      id: "therapy",
      num: "05",
      shortTitle: "治療・人工臓器",
      title: "治療機器・人工臓器・生命維持装置",
      desc: "人工呼吸器（VCV/PCV肺力学）、血液透析、ECMO、電気メス、AED・ペースメーカ"
    },
    {
      id: "safety",
      num: "06",
      shortTitle: "医用安全工学",
      title: "医用安全工学と電撃対策（JIS T 0601-1）",
      desc: "マクロ／ミクロショック、B/BF/CF形装着部、医用接地・非接地配線、EMC対策"
    },
    {
      id: "biomaterials",
      num: "07",
      shortTitle: "生体材料と流体",
      title: "バイオマテリアル・循環力学・次世代医療",
      desc: "生体適合材料、ハーゲン・ポアズイユの法則（r⁴則）、医療AI・手術支援ロボット"
    },
    {
      id: "practice",
      num: "08",
      shortTitle: "演習＆用語辞書",
      title: "確認クイズ（ME検定対応）＆ 用語辞書",
      desc: "16問の厳選4択問題と42語の検索可能な医用工学リファレンス"
    }
  ],

  deviceClasses: [
    {
      cls: "クラス I",
      jpName: "一般医療機器",
      risk: "極めて低い",
      regulation: "届出（PMDA）",
      examples: "メス、ピンセット、聴診器、X線増感紙、ガーゼ、鋼製小物"
    },
    {
      cls: "クラス II",
      jpName: "管理医療機器",
      risk: "比較的低い",
      regulation: "第三者認証（または承認）",
      examples: "MRI装置、X線CT装置、電子血圧計、超音波診断装置、心電計、パルスオキシメータ"
    },
    {
      cls: "クラス III",
      jpName: "高度管理医療機器",
      risk: "比較的高い",
      regulation: "厚生労働大臣承認",
      examples: "血液透析器（ダイアライザ）、人工呼吸器、人工骨、コンタクトレンズ、インスリンポンプ"
    },
    {
      cls: "クラス IV",
      jpName: "高度管理医療機器",
      risk: "極めて高い（生命直結）",
      regulation: "厚生労働大臣承認（厳格審査）",
      examples: "植込み型心臓ペースメーカ、ICD、人工心臓弁、冠動脈ステント、人工心肺用人工肺"
    }
  ],

  biosignals: [
    {
      name: "心電図（ECG）",
      source: "心筋の脱分極・再分極電位",
      amp: "0.5 〜 5 mV",
      freq: "0.05 〜 150 Hz",
      sensor: "体表面 Ag/AgCl 電極（標準12誘導）",
      clinical: "不整脈・心筋虚血・心肥大・電解質異常の診断"
    },
    {
      name: "脳波（EEG）",
      source: "大脳皮質錐体細胞のシナプス後電位",
      amp: "10 〜 100 μV",
      freq: "0.5 〜 60 Hz",
      sensor: "頭皮電極（国際10-20法）",
      clinical: "てんかん診断、睡眠段階判定、麻酔深度（BIS）、脳死判定"
    },
    {
      name: "筋電図（EMG）",
      source: "骨格筋運動単位の活動電位",
      amp: "50 μV 〜 5 mV",
      freq: "10 〜 500 Hz（針電極は数kHz）",
      sensor: "表面電極／同心円針電極",
      clinical: "神経筋疾患の診断、義手・リハビリ機器の筋電制御"
    },
    {
      name: "光電容積脈波（PPG）",
      source: "末梢細動脈の血液容積変化に伴う吸光変化",
      amp: "AC成分はDCの 0.5 〜 5%",
      freq: "0.5 〜 10 Hz",
      sensor: "赤色LED（660 nm）・近赤外LED（940 nm）＋受光ダイオード",
      clinical: "動脈血酸素飽和度（SpO₂）、脈拍数、灌流指標（PI）"
    },
    {
      name: "心音図（PCG）",
      source: "心臓弁の閉鎖・血流乱流による機械振動",
      amp: "微小音圧変化",
      freq: "20 〜 1,000 Hz",
      sensor: "圧電マイクロホン／加速度センサ",
      clinical: "弁膜症の心雑音解析、I〜IV音のタイミング計測"
    },
    {
      name: "眼電図（EOG）",
      source: "角膜（正）と網膜（負）の電位差（角膜網膜電位）",
      amp: "50 〜 3,500 μV",
      freq: "DC 〜 50 Hz",
      sensor: "眼窩周囲の皮膚電極",
      clinical: "眼球運動計測、睡眠ポリグラフ（REM睡眠検出）"
    }
  ],

  imagingModalities: [
    {
      name: "X線CT",
      physics: "X線管球からの透過X線減弱を多方向計測し断層再構成（HU値）",
      radiation: "あり（電離放射線）",
      strength: "空間分解能が高く撮影が超高速。骨・肺野・急性期出血・造影血管に極めて強い",
      weakness: "放射線被ばく、軟部組織コントラストはMRIに劣る、金属アーチファクト"
    },
    {
      name: "MRI（磁気共鳴画像）",
      physics: "強静磁場（1.5T/3T）中の水素原子核（¹H）の磁気共鳴とT1/T2緩和",
      radiation: "なし（非電離）",
      strength: "脳・脊髄・靭帯・軟骨など軟部組織コントラストが抜群。任意断面撮像が可能",
      weakness: "撮像時間が長い、強磁場による磁性体吸着事故・発熱（SAR）・ペースメーカ制限"
    },
    {
      name: "超音波診断（US）",
      physics: "圧電素子（2〜15 MHz）による音響インピーダンス界面のパルス反射＋ドプラ効果",
      radiation: "なし（機械波）",
      strength: "リアルタイム動画観察、ベッドサイド可搬、血流速度計測、妊婦・小児に安全",
      weakness: "肺（空気）や骨の背後は強い反射で観察困難（音響陰影）、検者依存性が高い"
    },
    {
      name: "核医学（PET / SPECT）",
      physics: "投与した放射性医薬品（¹⁸F-FDG等）から放出されるγ線／511 keV消滅放射線の検出",
      radiation: "あり（内部被ばく）",
      strength: "糖代謝・血流・受容体結合など「機能・分子レベル」の異常を早期検出",
      weakness: "空間分解能がCT/MRIより低く、形態把握にはPET-CT/PET-MRI融合が必要"
    }
  ],

  safetyLimits: [
    {
      type: "B形装着部",
      symbol: "人体シルエット記号",
      target: "体表面接触（接地またはフローティング）",
      normal: "100 μA 以下",
      singleFault: "500 μA 以下",
      examples: "X線装置、MRI、一般的な治療台・レーザー機器"
    },
    {
      type: "BF形装着部",
      symbol: "枠付き人体記号（F形絶縁）",
      target: "体表面・体腔接触（患者回路フローティング）",
      normal: "100 μA 以下",
      singleFault: "500 μA 以下",
      examples: "心電計（体表）、電子血圧計、パルスオキシメータ、超音波プローブ"
    },
    {
      type: "CF形装着部",
      symbol: "枠付きハート記号（心臓直接適用）",
      target: "心臓への直接導電接触（ミクロショック対策）",
      normal: "10 μA 以下",
      singleFault: "50 μA 以下",
      examples: "観血血圧トランスデューサ、体外式ペースメーカ、心臓カテーテル監視装置、透析装置（一部）"
    }
  ],

  biomaterials: [
    {
      category: "生体不活性材料（Bioinert）",
      materials: "チタン合金（Ti-6Al-4V）、コバルトクロム合金、アルミナ、ジルコニア、UHMWPE",
      mechanism: "体内で溶出・腐食せず安定な酸化皮膜を形成し、薄い線維性被膜に包まれて共存",
      uses: "人工股関節・膝関節、歯科インプラント、骨接合プレート"
    },
    {
      category: "生体活性材料（Bioactive）",
      materials: "ハイドロキシアパタイト（HA）、リン酸三カルシウム（β-TCP）、バイオガラス",
      mechanism: "骨の無機成分に近く、表面で骨組織と直接化学結合（オッセオインテグレーション促進）",
      uses: "人工骨補填材、インプラント表面コーティング"
    },
    {
      category: "生体吸収性材料（Biodegradable）",
      materials: "ポリ乳酸（PLA）、ポリグリコール酸（PGA）、PLGA、マグネシウム合金",
      mechanism: "加水分解により無害な代謝産物（乳酸等）へ分解・吸収され再手術（抜釘）不要",
      uses: "吸収性縫合糸、骨接合スクリュー、薬物送達（DDS）キャリア、組織工学スキャフォールド"
    },
    {
      category: "抗血栓性・機能性材料",
      materials: "MPCポリマー、ePTFE（延伸ポリテトラフルオロエチレン）、ニチノール（Ni-Ti）、ポリスルホン膜",
      mechanism: "血小板粘着・補体活性化を抑制する表面設計、超弾性・形状記憶、選択的透過性",
      uses: "人工血管、冠動脈ステント、人工心肺回路コーティング、透析中空糸膜"
    }
  ],

  quizQuestions: [
    {
      id: "q1",
      category: "基礎・生体電気",
      question: "一般的な神経細胞・心室筋細胞の静止膜電位に最も近い値と、その維持に主として寄与するイオン透過性の組合せとして正しいものはどれか。",
      options: [
        "約 +30 mV ／ Na⁺ の高い透過性",
        "約 −70 〜 −90 mV ／ K⁺ の高い透過性",
        "約 0 mV ／ Cl⁻ と Ca²⁺ の均等透過性",
        "約 −20 mV ／ Mg²⁺ ポンプの単独作用"
      ],
      answer: 1,
      explanation: "静止状態の細胞膜は K⁺ 透過性が Na⁺ より数十倍高いため、静止膜電位は K⁺ の平衡電位（ネルンスト電位、約 −90 mV）に近い −70 〜 −90 mV に保たれる。活動電位の脱分極相では電位依存性 Na⁺ チャネルが急開口し、電位は一時的に正（オーバーシュート、約 +30 mV）へ向かう。",
      chapterId: "bioelectricity"
    },
    {
      id: "q2",
      category: "基礎・生体電気",
      question: "医薬品医療機器等法（薬機法）において、植込み型心臓ペースメーカや人工心臓弁が分類される医療機器クラスはどれか。",
      options: [
        "クラス I（一般医療機器）",
        "クラス II（管理医療機器）",
        "クラス III（高度管理医療機器）",
        "クラス IV（高度管理医療機器）"
      ],
      answer: 3,
      explanation: "不具合が生命の危険に直結する植込み型ペースメーカ、人工心臓弁、冠動脈ステントなどは最もリスクの高い「クラス IV（高度管理医療機器）」。MRIやCTはクラス II、透析器や人工呼吸器はクラス III。",
      chapterId: "bioelectricity"
    },
    {
      id: "q3",
      category: "生体信号・処理",
      question: "差動増幅器の差動利得が Ad = 1000、同相利得が Ac = 0.01 のとき、同相信号除去比（CMRR）は何 dB か。",
      options: [
        "60 dB",
        "80 dB",
        "100 dB",
        "120 dB"
      ],
      answer: 2,
      explanation: "CMRR [dB] = 20 log₁₀(Ad / Ac) = 20 log₁₀(1000 / 0.01) = 20 log₁₀(10⁵) = 100 dB。心電計などの生体アンプでは、人体に誘導される商用交流（50/60 Hz）の同相雑音を抑圧するため 80〜120 dB 以上の高い CMRR が要求される。",
      chapterId: "biosignals"
    },
    {
      id: "q4",
      category: "生体信号・処理",
      question: "最高周波数成分が 150 Hz である診断用心電図信号を、エイリアシング（折り返し雑音）を起こさずにデジタル化するための理論上の最小サンプリング周波数（ナイキスト条件）はどれか。",
      options: [
        "75 Hz 以上",
        "150 Hz 以上",
        "300 Hz を超える周波数",
        "1,500 Hz 以上"
      ],
      answer: 2,
      explanation: "シャノン＝ナイキストの標本化定理により、信号の最高周波数 f_max に対してサンプリング周波数 f_s > 2 f_max が必要。f_max = 150 Hz のため理論上の下限は 300 Hz を超えること（臨床用心電計では余裕を見て 500〜1,000 Hz がよく使われる）。",
      chapterId: "biosignals"
    },
    {
      id: "q5",
      category: "生体センサ",
      question: "パルスオキシメータ（SpO₂ モニタ）の測定原理として正しい記述はどれか。",
      options: [
        "超音波のドプラ偏移から動脈血中の酸素分圧を直接測定する",
        "赤色光（約660 nm）と近赤外光（約940 nm）の脈動成分（AC/DC比）から酸化ヘモグロビン比率を算出する",
        "皮膚表面の電気伝導度変化から静脈血のヘモグロビン濃度を求める",
        "赤外線（4.26 μm）の吸収により血中二酸化炭素分圧を計測する"
      ],
      answer: 1,
      explanation: "パルスオキシメータはランベルト・ベールの法則に基づき、酸化ヘモグロビン（HbO₂）と還元ヘモグロビン（Hb）で吸光係数が逆転する2波長（約660 nm と 約940 nm）を用い、動脈脈動成分（AC）を定常成分（DC）で正規化した比 R から SpO₂ を算出する。4.26 μm 赤外線吸収はカプノメータ（CO₂）の原理。",
      chapterId: "sensors"
    },
    {
      id: "q6",
      category: "生体センサ",
      question: "観血的動脈圧測定（Aライン）において、圧力トランスデューサのゼロ点校正を行う際の基準高さとして正しいものはどれか。",
      options: [
        "患者の頭頂部の高さ",
        "患者の右心房（静脈角・中腋窩線と第4肋間の交点）の高さ",
        "モニター本体ディスプレイの中心の高さ",
        "足背動脈の高さ"
      ],
      answer: 1,
      explanation: "水柱による静水圧誤差（10 cm の高さずれで約 7.4 mmHg の誤差）を防ぐため、圧力トランスデューサのゼロ点は心臓（右心房レベル：静脈角／中腋窩線と第4肋間の交点）に合わせて大気開放ゼロ校正を行う。",
      chapterId: "sensors"
    },
    {
      id: "q7",
      category: "医用画像工学",
      question: "X線CTにおける CT値（Hounsfield Unit: HU）の定義において、「水」と「空気」の基準値として正しい組合せはどれか。",
      options: [
        "水 = 0 HU、空気 = −1000 HU",
        "水 = 100 HU、空気 = 0 HU",
        "水 = −1000 HU、空気 = 0 HU",
        "水 = 0 HU、空気 = +1000 HU"
      ],
      answer: 0,
      explanation: "HU = 1000 × (μ − μ_water) / μ_water で定義されるため、水は 0 HU、線減弱係数がほぼ 0 の空気は −1000 HU。脂肪は約 −100 HU、軟部組織は +30〜+60 HU、緻密骨は +700〜+1000 HU 以上。",
      chapterId: "imaging"
    },
    {
      id: "q8",
      category: "医用画像工学",
      question: "MRI（磁気共鳴画像）のスピンエコー法において、T2強調画像（T2WI）を得るための TR（繰り返し時間）と TE（エコー時間）の設定として正しいものはどれか。",
      options: [
        "短い TR ／ 短い TE",
        "長い TR ／ 長い TE",
        "長い TR ／ 短い TE",
        "短い TR ／ 長い TE"
      ],
      answer: 1,
      explanation: "長い TR で T1 緩和の差を小さくし、長い TE で T2 減衰の差を強調するのが T2 強調画像（T2WI）（脳脊髄液や浮腫が高信号＝白くなる）。「短TR・短TE＝T1WI」「長TR・短TE＝プロトン密度強調（PDWI）」。",
      chapterId: "imaging"
    },
    {
      id: "q9",
      category: "医用画像工学",
      question: "超音波診断装置において、プローブ周波数を高く（例：3 MHz → 12 MHz）したときの変化として正しいものはどれか。",
      options: [
        "距離分解能が向上し、生体深部への到達距離も長くなる",
        "距離分解能は低下するが、生体深部への到達距離が長くなる",
        "距離分解能が向上する一方、減衰が大きくなり到達深度は浅くなる",
        "音響インピーダンスが 0 になり骨の背後まで観察できる"
      ],
      answer: 2,
      explanation: "超音波の波長 λ = c / f は周波数が高いほど短くなるため空間（距離）分解能は向上するが、生体組織での吸収減衰は周波数にほぼ比例して増加し、深部到達性が低下する。腹部深部には 3〜5 MHz、甲状腺や血管表在には 7.5〜15 MHz を使い分ける。",
      chapterId: "imaging"
    },
    {
      id: "q10",
      category: "治療・人工臓器",
      question: "人工呼吸器による陽圧換気で、肺コンプライアンス C が低下（ARDS等で肺が硬く）し、従量式換気（VCV）で同じ一回換気量を送気した場合、どのように変化するか。",
      options: [
        "プラトー圧（P_plat）が上昇する",
        "プラトー圧（P_plat）が低下する",
        "気道抵抗成分（PIP − P_plat）のみが増大し、プラトー圧は変わらない",
        "PEEP が自動的にゼロになる"
      ],
      answer: 0,
      explanation: "肺の運動方程式 P_aw = V/C + R・V̇ + PEEP より、吸気終末ポーズ（流量 V̇ = 0）でのプラトー圧は P_plat = V_T / C + PEEP。コンプライアンス C が低下すると V_T / C が増大し、プラトー圧とドライビングプレッシャー ΔP が上昇する。",
      chapterId: "therapy"
    },
    {
      id: "q11",
      category: "治療・人工臓器",
      question: "血液透析（HD）において、尿素やカリウムなどの小分子溶質を除去する主たる物理的機序はどれか。",
      options: [
        "遠心力による密度分離",
        "濃度勾配に基づく半透膜を介した拡散（Diffusion）",
        "静電引力による電気泳動",
        "高周波電流による熱分解"
      ],
      answer: 1,
      explanation: "血液透析（HD）では血液と透析液を対向流で流し、半透膜を隔てた「濃度勾配による拡散」で尿素・クレアチニン・K⁺ などの小分子溶質を効率的に除去する。余剰水分の除去は膜間圧力差（TMP）による「限外濾過（Ultrafiltration）」で行う。",
      chapterId: "therapy"
    },
    {
      id: "q12",
      category: "治療・人工臓器",
      question: "電気メス（高周波手術装置）が商用周波数（50/60 Hz）ではなく 300 kHz〜数 MHz の高周波電流を用いる最大の理由はどれか。",
      options: [
        "高周波ほど対極板の面積を小さくできるため",
        "神経や心筋の興奮（ファラデー効果による電撃・心室細動）を避け、ジュール熱作用のみを得るため",
        "高周波では人体インピーダンスが無限大になるため",
        "商用電源より電磁ノイズ（EMI）が一切発生しないため"
      ],
      answer: 1,
      explanation: "50/60 Hz 付近の低周波電流は神経・心筋を脱分極させ電撃・心室細動を引き起こす。約 100 kHz を超える高周波ではイオンの移動が電界反転に追随できず興奮作用がほぼ消失し、生体組織の抵抗によるジュール熱（切開・凝固）を安全に利用できる。",
      chapterId: "therapy"
    },
    {
      id: "q13",
      category: "医用安全工学",
      question: "心臓カテーテル等で心臓に直接電流が流れた場合に心室細動を引き起こしうる「ミクロショック」の閾値（最小心室細動電流）と、JIS T 0601-1 における CF形装着部の正常状態患者漏れ電流許容値として正しい組合せはどれか。",
      options: [
        "閾値：約 100 mA ／ 許容値：1 mA 以下",
        "閾値：約 10 mA ／ 許容値：500 μA 以下",
        "閾値：約 100 μA（0.1 mA） ／ 許容値：10 μA 以下",
        "閾値：約 1 μA ／ 許容値：0.1 μA 以下"
      ],
      answer: 2,
      explanation: "ミクロショックはわずか 100 μA（0.1 mA）程度で心室細動を誘発しうるため、JIS T 0601-1 では安全率 10 倍を確保し、心臓直接適用の CF形装着部の患者漏れ電流許容値を「正常状態 10 μA 以下、単一故障状態 50 μA 以下」と定めている。",
      chapterId: "safety"
    },
    {
      id: "q14",
      category: "医用安全工学",
      question: "手術室やICUなどに設置される「非接地配線方式（絶縁変圧器＋絶縁監視装置）」の主たる目的として正しいものはどれか。",
      options: [
        "電源電圧を 200 V から 1,000 V へ昇圧して機器出力を高める",
        "1線地絡（単一故障）が発生しても大電流・ブレーカー遮断を起こさず、生命維持装置の電源供給を維持しつつ警報を出す",
        "すべての保護接地線を不要にし、金属外装の等電位化を省略する",
        "商用交流の周波数を 60 Hz から 400 Hz へ変換する"
      ],
      answer: 1,
      explanation: "非接地配線方式では絶縁変圧器で電源を大地から浮かせるため、1線地絡が起きても地絡電流が小さく遮断器が落ちない。絶縁監視装置（LIM）が異常を警報しつつ、人工呼吸器や人工心肺などの生命維持装置への通電を継続できる。",
      chapterId: "safety"
    },
    {
      id: "q15",
      category: "生体材料・流体",
      question: "ハーゲン・ポアズイユの法則に従う層流血管において、動脈硬化により血管の内径（半径 r）が元の 1/2（50%狭窄）になった場合、圧力差 ΔP と粘性係数・長さが一定なら血流量 Q は元の何倍になるか。",
      options: [
        "1/2 倍（50%）",
        "1/4 倍（25%）",
        "1/8 倍（12.5%）",
        "1/16 倍（6.25%）"
      ],
      answer: 3,
      explanation: "ハーゲン・ポアズイユの法則 Q = (π ΔP r⁴) / (8 η L) により、血流量は半径 r の「4乗」に比例する（流体抵抗は r⁴ に反比例）。半径が 1/2 になると (1/2)⁴ = 1/16 倍（6.25%）に激減し、流路抵抗は 16 倍になる。",
      chapterId: "biomaterials"
    },
    {
      id: "q16",
      category: "生体材料・流体",
      question: "生体活性セラミックスとして知られ、骨の主たる無機成分と化学構造が近く骨組織と直接結合する材料はどれか。",
      options: [
        "ポリエチレンテレフタレート（PET）",
        "ハイドロキシアパタイト（HA）",
        "シリコーンゴム（PDMS）",
        "ステンレス鋼（SUS316L）"
      ],
      answer: 1,
      explanation: "ハイドロキシアパタイト（Ca₁₀(PO₄)₆(OH)₂）は人骨や歯のエナメル質の主成分に近い生体活性セラミックスで、骨芽細胞による新生骨形成を促し骨と直接化学結合する。",
      chapterId: "biomaterials"
    }
  ],

  glossary: [
    {
      term: "静止膜電位",
      en: "Resting Membrane Potential",
      category: "生体電気",
      badge: "−70〜−90 mV",
      def: "興奮していない細胞の膜内外の電位差。主に K⁺ 濃度勾配と K⁺ 透過性、Na⁺/K⁺-ATPase ポンプにより細胞内が負に保たれる。"
    },
    {
      term: "ネルンストの式",
      en: "Nernst Equation",
      category: "生体電気",
      badge: "E = (RT/zF) ln(Co/Ci)",
      def: "単一イオンの濃度勾配による拡散力と静電気力が釣り合う平衡電位を求める基本式。37℃の1価陽イオンでは 61.5 log₁₀(Co/Ci) mV。"
    },
    {
      term: "活動電位",
      en: "Action Potential",
      category: "生体電気",
      badge: "全か無かの法則",
      def: "閾値を超える脱分極刺激で電位依存性 Na⁺ チャネルが開口し、一過性に膜電位が反転したのち K⁺ 流出で再分極するパルス信号。"
    },
    {
      term: "不応期",
      en: "Refractory Period",
      category: "生体電気",
      badge: "絶対 / 相対",
      def: "活動電位発生直後に次の興奮が生じない（絶対不応期）または高い閾値を要する（相対不応期）期間。興奮の逆流を防ぐ。"
    },
    {
      term: "医療機器クラス分類",
      en: "Medical Device Classification",
      category: "基礎・法規",
      badge: "Class I 〜 IV",
      def: "薬機法に基づくリスク分類。一般（I）・管理（II）・高度管理（III/IV）の4段階で規制・審査の厳格さが定められる。"
    },
    {
      term: "CMRR（同相信号除去比）",
      en: "Common-Mode Rejection Ratio",
      category: "生体信号",
      badge: "20 log₁₀(Ad/Ac) dB",
      def: "差動増幅器が同相雑音（商用交流ハム等）を抑圧し差動信号（生体電位）のみを増幅する性能指標。生体アンプでは 80〜120 dB 以上が目安。"
    },
    {
      term: "計装増幅器",
      en: "Instrumentation Amplifier",
      category: "生体信号",
      badge: "高入力Z・高CMRR",
      def: "3個のオペアンプ等で構成され、極めて高い入力インピーダンスと高CMRR、単一抵抗での利得可変を両立する生体信号計測の標準フロントエンド。"
    },
    {
      term: "ノッチフィルタ",
      en: "Notch Filter",
      category: "生体信号",
      badge: "50 Hz / 60 Hz",
      def: "特定の狭い周波数帯域のみを急峻に減衰させる帯域阻止フィルタ。商用交流電源由来のハム雑音除去に用いる。"
    },
    {
      term: "標本化定理",
      en: "Nyquist–Shannon Sampling Theorem",
      category: "生体信号",
      badge: "fs > 2 fmax",
      def: "アナログ信号をエイリアシングなしで復元するには、最高周波数成分の2倍を超えるサンプリング周波数が必要であるという定理。"
    },
    {
      term: "Ag/AgCl 電極",
      en: "Silver / Silver Chloride Electrode",
      category: "生体信号",
      badge: "低分極電圧",
      def: "銀の表面に塩化銀を被覆した非分極性生体電極。接触インピーダンスが低く分極電圧が安定しており、心電図・脳波計測の標準。"
    },
    {
      term: "ランベルト・ベールの法則",
      en: "Beer–Lambert Law",
      category: "生体センサ",
      badge: "A = ε c l",
      def: "吸光度 A がモル吸光係数 ε、物質濃度 c、光路長 l の積に比例する光学法則。パルスオキシメータや血液ガス分析・生化学自動分析の基盤。"
    },
    {
      term: "SpO₂（経皮的動脈血酸素飽和度）",
      en: "Peripheral Oxygen Saturation",
      category: "生体センサ",
      badge: "正常 96〜100%",
      def: "パルスオキシメータで非観血的に測定する、動脈血中の全ヘモグロビンに対する酸化ヘモグロビンの割合。"
    },
    {
      term: "ホイートストンブリッジ",
      en: "Wheatstone Bridge",
      category: "生体センサ",
      badge: "ひずみゲージ変換",
      def: "4辺の抵抗の微小な変化を高感度に電圧変化へ変換する回路。観血的動脈圧トランスデューサの半導体ひずみゲージに広く利用される。"
    },
    {
      term: "オシロメトリック法",
      en: "Oscillometric Method",
      category: "生体センサ",
      badge: "非観血血圧 NIBP",
      def: "カフ圧減圧時の脈動振幅（オシレーション）を検出し、最大振幅点を平均血圧（MAP）として収縮期・拡張期血圧を算出する自動血圧計の方式。"
    },
    {
      term: "カプノメータ",
      en: "Capnometer (EtCO₂)",
      category: "生体センサ",
      badge: "IR 4.26 μm",
      def: "CO₂ 分子による波長 4.26 μm 赤外線吸収を利用し、呼気終末二酸化炭素分圧（EtCO₂）を連続監視する装置。気管挿管確認・換気評価に必須。"
    },
    {
      term: "CT値（ハンスフィールド値）",
      en: "Hounsfield Unit (HU)",
      category: "医用画像",
      badge: "水=0, 空気=−1000",
      def: "組織のX線線減弱係数 μ を水を基準に規格化した数値。CT画像の濃淡表示と定量的組織評価に用いられる。"
    },
    {
      term: "ウィンドウレベル / 幅（WL / WW）",
      en: "Window Level / Window Width",
      category: "医用画像",
      badge: "階調マッピング",
      def: "広いCT値範囲（約4000階調）から診断目的に応じた範囲（WW）と中心（WL）を切り出し、ディスプレイの256階調へ写像する操作。"
    },
    {
      term: "ラーモア周波数",
      en: "Larmor Frequency",
      category: "医用画像",
      badge: "ω₀ = γ B₀",
      def: "静磁場 B₀ 中で原子核スピンが歳差運動する共鳴周波数。¹H の磁気回転比 γ/(2π) は 42.58 MHz/T（1.5T で約 63.9 MHz）。"
    },
    {
      term: "T1緩和・T2緩和",
      en: "T1 / T2 Relaxation",
      category: "医用画像",
      badge: "縦緩和 / 横緩和",
      def: "MRIでRFパルス照射後に縦磁化が回復する時定数がT1（スピン-格子緩和）、横磁化が位相分散で減衰する時定数がT2（スピン-スピン緩和）。"
    },
    {
      term: "k空間（k-space）",
      en: "k-space",
      category: "医用画像",
      badge: "2D FFT",
      def: "MRIの位相・周波数エンコード勾配磁場で収集される空間周波数データ配列。2次元逆フーリエ変換により実空間画像が再構成される。"
    },
    {
      term: "音響インピーダンス",
      en: "Acoustic Impedance",
      category: "医用画像",
      badge: "Z = ρ c",
      def: "媒質の密度 ρ と音速 c の積。異なる組織の Z の差が大きいほど界面での超音波反射率 R = ((Z₂−Z₁)/(Z₂+Z₁))² が高くなる。"
    },
    {
      term: "ドプラ効果（超音波）",
      en: "Ultrasonic Doppler Effect",
      category: "医用画像",
      badge: "Δf = 2f₀v cosθ / c",
      def: "移動する赤血球で反射した超音波の周波数偏移から血流速度と方向を非侵襲的に計測する原理。カラードプラやパルスドプラに応用。"
    },
    {
      term: "FDG-PET",
      en: "Fluorodeoxyglucose PET",
      category: "医用画像",
      badge: "511 keV 同時計数",
      def: "ブドウ糖類似の放射性薬剤 ¹⁸F-FDG を投与し、陽電子消滅時に180°反対方向へ放出される 511 keV γ線を同時計数して糖代謝を画像化する。"
    },
    {
      term: "肺コンプライアンス",
      en: "Lung Compliance",
      category: "治療・人工臓器",
      badge: "C = ΔV / ΔP",
      def: "単位圧変化あたりの肺容積変化（膨らみやすさ）。正常成人で約 50〜80 mL/cmH₂O。ARDSや肺線維症で低下し、肺気腫で上昇する。"
    },
    {
      term: "PEEP（呼気終末陽圧）",
      en: "Positive End-Expiratory Pressure",
      category: "治療・人工臓器",
      badge: "通常 5〜15 cmH₂O",
      def: "人工呼吸器で呼気終末に気道内を陽圧に保つ設定。肺胞の虚脱（無気肺）を防ぎ機能的残気量と酸素化を改善する。"
    },
    {
      term: "VCV / PCV",
      en: "Volume / Pressure Control Ventilation",
      category: "治療・人工臓器",
      badge: "従量式 / 従圧式",
      def: "VCVは一回換気量を保証する反面、抵抗やC悪化で気道内圧が上昇。PCVは吸気圧を制限し圧外傷を防ぎやすいが換気量が肺力学に依存する。"
    },
    {
      term: "クリアランス（血液透析）",
      en: "Dialyzer Clearance",
      category: "治療・人工臓器",
      badge: "K = QB(Cbi−Cbo)/Cbi",
      def: "単位時間あたりに溶質が完全に除去されたとみなせる血液流量（mL/min）。ダイアライザの除去性能を表す指標。"
    },
    {
      term: "TMP（膜間圧力差）",
      en: "Transmembrane Pressure",
      category: "治療・人工臓器",
      badge: "限外濾過駆動圧",
      def: "透析器の血液側圧力と透析液側圧力の差。限外濾過（除水）速度を決定する。"
    },
    {
      term: "ECMO（体外式膜型人工肺）",
      en: "Extracorporeal Membrane Oxygenation",
      category: "治療・人工臓器",
      badge: "VV / VA-ECMO",
      def: "遠心ポンプと膜型人工肺で重症呼吸不全（VV）や心原性ショック（VA）のガス交換・循環を長期補助する生命維持管理装置。"
    },
    {
      term: "クレストファクター",
      en: "Crest Factor",
      category: "治療・人工臓器",
      badge: "Vpeak / Vrms",
      def: "電気メス波形の波高値と実効値の比。切開モード（連続正弦波）は約 1.4 と低く、凝固モード（間欠波）は 3〜8 以上と高い。"
    },
    {
      term: "二相性除細動波形",
      en: "Biphasic Defibrillation Waveform",
      category: "治療・人工臓器",
      badge: "120〜200 J",
      def: "通電途中で電流極性を反転させる除細動波形。従来の単相性より低いエネルギーで高い除細動成功率と心筋障害低減を実現する。"
    },
    {
      term: "マクロショック / ミクロショック",
      en: "Macroshock / Microshock",
      category: "医用安全",
      badge: "100 mA / 100 μA",
      def: "体表面経由の電撃がマクロショック、心臓カテーテル等で心臓へ直接流れる電撃がミクロショック。心室細動閾値に約1000倍の差がある。"
    },
    {
      term: "CF形装着部",
      en: "Type CF Applied Part",
      category: "医用安全",
      badge: "≤ 10 μA（正常時）",
      def: "JIS T 0601-1 において心臓への直接適用が認められた最高レベルのフローティング絶縁装着部。"
    },
    {
      term: "等電位接地（医用接地）",
      en: "Equipotential Earthing",
      category: "医用安全",
      badge: "接地線抵抗 ≤ 0.1 Ω",
      def: "患者周辺の医療機器や金属部の電位差をほぼゼロ（10 mV以下）に保ち、ミクロショックを防ぐ保護接地設備（JIS T 1022）。"
    },
    {
      term: "非接地配線方式（アイソレーション）",
      en: "Isolated Power System (IPS)",
      category: "医用安全",
      badge: "絶縁変圧器 + LIM",
      def: "絶縁変圧器で電源を大地から絶縁し、1線地絡時でも電源遮断を防ぎつつ絶縁監視装置（LIM）で警報を発する手術室・ICU向け配電。"
    },
    {
      term: "瞬時特別非常電源",
      en: "Instantaneous Special Emergency Power",
      category: "医用安全",
      badge: "0.5秒以内切替",
      def: "停電時に 0.5 秒以内（無停電電源装置 UPS 等）で復旧し、10分以上給電する非常電源。手術室・ICU の生命維持機器に必須。"
    },
    {
      term: "EMC（電磁両立性）",
      en: "Electromagnetic Compatibility",
      category: "医用安全",
      badge: "EMI + EMS",
      def: "機器が過度な電磁妨害（EMI）を出さず、かつ周囲の電磁環境下で誤動作しない耐性（EMS）を両立させる性能。IEC 60601-1-2 で規定。"
    },
    {
      term: "生体適合性",
      en: "Biocompatibility",
      category: "生体材料",
      badge: "ISO 10993",
      def: "材料が生体内で毒性・炎症・発がん・血栓などの有害反応を起こさず、目的に適した宿主応答を示す性質。"
    },
    {
      term: "ハーゲン・ポアズイユの法則",
      en: "Hagen–Poiseuille Law",
      category: "バイオメカニクス",
      badge: "Q = πΔPr⁴ / (8ηL)",
      def: "円管内の定常層流の流量が管半径 r の4乗に比例する流体力学法則。微小血管の収縮や動脈狭窄による血流低下を説明する。"
    },
    {
      term: "ラプラスの法則（血管・心室）",
      en: "Law of Laplace",
      category: "バイオメカニクス",
      badge: "T = P r / h",
      def: "円筒・球殻の壁応力 T が内圧 P と半径 r に比例し壁厚 h に反比例する法則。大動脈瘤の拡大に伴う破裂リスク上昇を説明する。"
    },
    {
      term: "レイノルズ数",
      en: "Reynolds Number",
      category: "バイオメカニクス",
      badge: "Re = ρ v D / η",
      def: "慣性力と粘性力の比を表す無次元数。円管内では約 2,000〜2,300 を超えると層流から乱流へ遷移し、血管雑音（スリル・ブルーイ）の原因となる。"
    },
    {
      term: "SaMD（プログラム医療機器）",
      en: "Software as a Medical Device",
      category: "次世代医療",
      badge: "AI診断支援・治療アプリ",
      def: "汎用PCやスマートフォン上で単独動作し、疾病の診断・治療・予防を目的とするソフトウェア。画像診断支援AI（CADx/CADe）や治療用アプリが含まれる。"
    }
  ]
};
