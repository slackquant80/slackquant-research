export type PdsCanonicalMonthlyReturnRow = {
  holdingMonth: string;
  coreDynamicFx: number;
  adaptiveDynamicFx: number;
};

export type PdsCanonicalCumulativeRow = {
  holdingMonth: string;
  coreDynamicFxWealth: number;
  coreWealth: number;
};

export type PdsCanonicalPerformanceRow = {
  label: string;
  supportStart: string;
  supportEnd: string;
  cumulativeReturn: number;
  cagr: number;
  annVol: number;
  sharpe: number;
  mdd: number;
  calmar: number;
};

export type PdsCanonicalSummary = {
  contract: "PDS_CANONICAL_PLATFORM_SUMMARY_V1";
  generatedAt: string;
  systemAsOfKst: string;
  officialSignal: string;
  holdingMonth: string;
  executionClose: string;
  markThrough: string;
  completedThrough: string;
  coreProviders: string[];
  coreVersionId?: string;
  coreSharedViewSha256?: string;
  adaptiveState: string | null;
  adaptiveRiskBudget: number | null;
  previewAvailable: boolean;
  previewSignal: string | null;
  previewHolding: string | null;
  previewThrough: string | null;
  adaptivePreviewAvailable: boolean;
  adaptivePreviewState: string | null;
  adaptivePreviewRiskBudget: number | null;
  officialFxHedge: number;
  officialFxZscore: number;
  previewFxAvailable: boolean;
  previewFxHedge: number | null;
  previewFxZscore: number | null;
  recentMonthlyReturns: PdsCanonicalMonthlyReturnRow[];
  cumulativePath: PdsCanonicalCumulativeRow[];
  performance: PdsCanonicalPerformanceRow[];
};

// Generated from the current PDS public dashboard.
// PREVIEW_UNAVAILABLE_IS_VALID_AT_MONTH_END: empty Preview arrays bind as explicit null state.
// MONTH_END_UNAVAILABLE_IS_VALID: current Adaptive/Preview states bind as explicit nulls until their execution clocks open.
// Do not hand-edit numerical values; refresh through the PDS publication workflow.
export const pdsCanonicalSummary: PdsCanonicalSummary = {
  "contract": "PDS_CANONICAL_PLATFORM_SUMMARY_V1",
  "generatedAt": "",
  "systemAsOfKst": "",
  "officialSignal": "2026-11",
  "holdingMonth": "2026-12",
  "executionClose": "2026-12-01",
  "markThrough": "2026-12-07",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V2_0",
  "coreSharedViewSha256": "b7e156b3cb0d6948cd9ed99f9651837297de0e0331bee21886d0357ae1e8fcd1",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-07",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.430956930659469,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.009047658941512049,
      "adaptiveDynamicFx": 0.009047658941512493
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06693864453551157,
      "adaptiveDynamicFx": 0.06693864453551135
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.05251377310508576,
      "adaptiveDynamicFx": 0.05251377310508598
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.042237379014515186,
      "adaptiveDynamicFx": -0.042237379014515075
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.06845561272620593,
      "adaptiveDynamicFx": 0.06845561272620548
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.06351562333565375,
      "adaptiveDynamicFx": 0.06351562333565375
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.006210012375384766,
      "adaptiveDynamicFx": 0.006730094716712376
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.04804429872458449,
      "adaptiveDynamicFx": -0.030469317980230115
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.025990728810531438,
      "adaptiveDynamicFx": 0.02210682838923672
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.008485223684309706,
      "adaptiveDynamicFx": -0.008485223684309484
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.027697370468756866,
      "adaptiveDynamicFx": -0.027697370468756977
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04045461345826307,
      "adaptiveDynamicFx": -0.04045461345826351
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0067018068557343,
      "coreWealth": 0.9949144218455919
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0120138333340627,
      "coreWealth": 1.0124841931189938
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0240044360965126,
      "coreWealth": 1.0225495593394873
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.035865442692009,
      "coreWealth": 1.0244402967633364
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0435482631549142,
      "coreWealth": 1.0425568291662826
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0339650445807271,
      "coreWealth": 1.0533230151595876
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.034354031400754,
      "coreWealth": 1.0662906279580173
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0913977030996913,
      "coreWealth": 1.12226184794534
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.057400240909397,
      "coreWealth": 1.0811420035285022
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0353585644269578,
      "coreWealth": 1.0742178579662371
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0512009208327313,
      "coreWealth": 1.0838478048015119
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0703820668377126,
      "coreWealth": 1.0940112269123317
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.102989563853609,
      "coreWealth": 1.0905067389015286
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1079556173864464,
      "coreWealth": 1.1007262746117854
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1351803281932265,
      "coreWealth": 1.1264136919837944
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1295118252509881,
      "coreWealth": 1.122641633597539
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.104610924436706,
      "coreWealth": 1.0857741892958386
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0989607485853676,
      "coreWealth": 1.090366277206236
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0827951229767023,
      "coreWealth": 1.0749427889643501
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.1019254582931743,
      "coreWealth": 1.0977996595567665
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.108236314084373,
      "coreWealth": 1.1013388199064684
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1366831072964945,
      "coreWealth": 1.120249911351807
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1703567048957575,
      "coreWealth": 1.1391855829372723
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1420234126674405,
      "coreWealth": 1.1000056747345244
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1677470280641389,
      "coreWealth": 1.140937713978424
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1893298926427442,
      "coreWealth": 1.147073003986754
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.237269561996215,
      "coreWealth": 1.1831842227060465
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2245844375690729,
      "coreWealth": 1.1757908010425853
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2266216112256436,
      "coreWealth": 1.1951305534298862
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.244010758887764,
      "coreWealth": 1.2055316928567523
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2641033633185041,
      "coreWealth": 1.236124713324665
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2847285821825567,
      "coreWealth": 1.2400763694224306
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2841543462031897,
      "coreWealth": 1.2272981036617892
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.257482182201876,
      "coreWealth": 1.1994584572672995
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3358207820729544,
      "coreWealth": 1.2762937115920117
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.375948503380418,
      "coreWealth": 1.301538420668502
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3969929840876358,
      "coreWealth": 1.332856114975196
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.471768919600323,
      "coreWealth": 1.4108291229702148
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5273587720331472,
      "coreWealth": 1.4660398374758192
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4632321943425357,
      "coreWealth": 1.4187479309273197
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4160919842840585,
      "coreWealth": 1.3939069918260265
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4934067207802533,
      "coreWealth": 1.4869596396824136
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.544237468794238,
      "coreWealth": 1.5628125227741927
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5790696225288443,
      "coreWealth": 1.564602561160923
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.6103732962349167,
      "coreWealth": 1.5869011066521934
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.639805980163955,
      "coreWealth": 1.605566783933326
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6891206980584454,
      "coreWealth": 1.668982766655243
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.724440775342893,
      "coreWealth": 1.6977592129762804
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7581303603652703,
      "coreWealth": 1.714000086871934
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7890669134045518,
      "coreWealth": 1.73326029461554
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.8236867141848045,
      "coreWealth": 1.754725700640643
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7709716428386797,
      "coreWealth": 1.6859924090268386
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8382111454920598,
      "coreWealth": 1.7626160171662362
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.825421197240126,
      "coreWealth": 1.7335105628257297
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8731167760285967,
      "coreWealth": 1.779908090469056
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.817205434535311,
      "coreWealth": 1.7143652828105644
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8140458980160445,
      "coreWealth": 1.7190358747500127
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8611650944119897,
      "coreWealth": 1.7517821239367055
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8609121372572517,
      "coreWealth": 1.7112680529260096
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8492875500644916,
      "coreWealth": 1.7085157479234048
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8321222182680421,
      "coreWealth": 1.6651676132618713
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8649410209268236,
      "coreWealth": 1.6947796488542424
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8374026003770638,
      "coreWealth": 1.6644799092848932
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7890611939276206,
      "coreWealth": 1.6109062360583644
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8100972910385698,
      "coreWealth": 1.631532707649981
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.8373286230247825,
      "coreWealth": 1.6681006870598638
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.7925401545878819,
      "coreWealth": 1.63592931783226
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8403087317798277,
      "coreWealth": 1.7045535872096094
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.853713679360286,
      "coreWealth": 1.6589245648292925
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8843360289737912,
      "coreWealth": 1.7007546292027467
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9303553585793125,
      "coreWealth": 1.7145322421085545
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9254752954749021,
      "coreWealth": 1.721928140736348
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9667224070417848,
      "coreWealth": 1.7583001962306326
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9700875734550791,
      "coreWealth": 1.792494995126331
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9764880308471005,
      "coreWealth": 1.7666721855028826
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9496688458609719,
      "coreWealth": 1.7279970653873602
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9404038656984761,
      "coreWealth": 1.7200309911830098
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9655960730764455,
      "coreWealth": 1.7822395419077597
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0407568627177652,
      "coreWealth": 1.8585354594009027
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.0595095570114292,
      "coreWealth": 1.8411688695066237
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.111543426751468,
      "coreWealth": 1.8832937027038599
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.1828831052978797,
      "coreWealth": 1.9354987261165488
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1388573166924227,
      "coreWealth": 1.8722277265075804
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.1744625778101123,
      "coreWealth": 1.9107328691371526
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2340632225152977,
      "coreWealth": 1.955523197825333
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2392937642332105,
      "coreWealth": 1.9741639059972764
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.248194983232627,
      "coreWealth": 2.008221847578014
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.291232268127159,
      "coreWealth": 2.0607667525809275
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3240009210777153,
      "coreWealth": 2.04189648243364
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.3935258283767893,
      "coreWealth": 2.0923831448381915
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4020185404889727,
      "coreWealth": 2.0460129995519107
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4442187231359593,
      "coreWealth": 2.0829560527092528
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.4359181626992434,
      "coreWealth": 2.0792067497043054
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.4189499221764907,
      "coreWealth": 2.0496643308826417
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4160377159206354,
      "coreWealth": 2.05597406897678
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.3983042619157477,
      "coreWealth": 2.086848221382209
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.464549147442908,
      "coreWealth": 2.162369582115929
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5098682277104616,
      "coreWealth": 2.1682390261950366
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.56154813244611,
      "coreWealth": 2.2190992253592405
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.743074850618601,
      "coreWealth": 2.361021152497267
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.8740398798455127,
      "coreWealth": 2.4560928670054096
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 2.9167116888962266,
      "coreWealth": 2.460894783177253
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 2.943101101488081,
      "coreWealth": 2.5038272420878718
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.140108299952664,
      "coreWealth": 2.680650303485426
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.305007234741775,
      "coreWealth": 2.8186048340175733
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.165412391522272,
      "coreWealth": 2.6350714005248776
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.3821026363150537,
      "coreWealth": 2.8436061670914565
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.596918993445762,
      "coreWealth": 3.003296789360688
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.5745820819832073,
      "coreWealth": 2.93317606619152
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.402843792620859,
      "coreWealth": 2.814388792273651
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.491286182819468,
      "coreWealth": 2.9506858829658986
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.4616618386123053,
      "coreWealth": 2.9369978153875698
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.365782908230702,
      "coreWealth": 2.8763454022724537
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.2296214616938004,
      "coreWealth": 2.767269154401591
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.282228985770335,
      "cagr": 0.13205078233954137,
      "annVol": 0.10940464260823546,
      "sharpe": 1.191013858139491,
      "mdd": -0.15167449647629427,
      "calmar": 0.8706195531044999
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.83455238172247,
      "cagr": 0.11485911319157194,
      "annVol": 0.10685751764606437,
      "sharpe": 1.073277685661879,
      "mdd": -0.13428085970050863,
      "calmar": 0.8553647440725827
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.9688033076587252,
      "cagr": 0.1291529519695751,
      "annVol": 0.10740921400451872,
      "sharpe": 1.1876271857010332,
      "mdd": -0.12686954631022251,
      "calmar": 1.0179980596270848
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7073043289001117,
      "cagr": 0.1006650216727294,
      "annVol": 0.10572224867836857,
      "sharpe": 0.9624923428057203,
      "mdd": -0.10627331790142913,
      "calmar": 0.9472276170590481
    }
  ]
} as PdsCanonicalSummary;
