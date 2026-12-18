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
  "markThrough": "2026-12-17",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "23db20a65327781d5b8394aac503b45ade64b70fa066713ecdef4699cf4f3454",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-17",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.16593840909427704,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.006536818649895304,
      "adaptiveDynamicFx": 0.006536818649895304
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.0671924264443291,
      "adaptiveDynamicFx": 0.0671924264443291
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.049193810323175935,
      "adaptiveDynamicFx": 0.049193810323175935
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.033456753759319446,
      "adaptiveDynamicFx": -0.006931498106710454
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.05972642771794834,
      "adaptiveDynamicFx": 0.05551311290158578
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.053493179179435746,
      "adaptiveDynamicFx": 0.053493179179435746
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.01443418028092014,
      "adaptiveDynamicFx": -0.0026269493036783498
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.03593223548646851,
      "adaptiveDynamicFx": -0.025652421651639723
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.023959207508687408,
      "adaptiveDynamicFx": 0.021279822033059226
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488359336555672,
      "adaptiveDynamicFx": -0.007488359336555561
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.02427092696123445,
      "adaptiveDynamicFx": -0.024270926961234784
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04307244661598386,
      "adaptiveDynamicFx": -0.043072446615984195
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066885220115729,
      "coreWealth": 0.9949012925525303
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0101602162097958,
      "coreWealth": 1.0106297144778953
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0226179386943564,
      "coreWealth": 1.0211650318339196
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.031626888172824,
      "coreWealth": 1.0202484916595806
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0406501718473231,
      "coreWealth": 1.0396614912207804
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0332581533123963,
      "coreWealth": 1.0526028894202792
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0341729846653793,
      "coreWealth": 1.066103991244386
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0852901932849834,
      "coreWealth": 1.1159816210110791
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0524899116883433,
      "coreWealth": 1.0761214228943725
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0318097763245786,
      "coreWealth": 1.0705358760087842
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474759135475784,
      "coreWealth": 1.080007110897167
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0674429158029461,
      "coreWealth": 1.0910071928115672
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996195529742516,
      "coreWealth": 1.0871748673276276
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028351025877543,
      "coreWealth": 1.0956391708596003
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.128593463981167,
      "coreWealth": 1.1198776960266477
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1262061963784622,
      "coreWealth": 1.119356111025257
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.0992261224542172,
      "coreWealth": 1.0804812133911887
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.094389867482726,
      "coreWealth": 1.0858311428824161
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.069484969005272,
      "coreWealth": 1.0617291590467508
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.0907349551521073,
      "coreWealth": 1.0866510555871636
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973449535288713,
      "coreWealth": 1.0905152455217177
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.123423303175749,
      "coreWealth": 1.1071818061820748
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1539743980163224,
      "coreWealth": 1.123239600200352
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1341610149587387,
      "coreWealth": 1.092432553202461
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1586697197842435,
      "coreWealth": 1.132068803924239
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1808528602299504,
      "coreWealth": 1.1388971605182683
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2331166751276719,
      "coreWealth": 1.1792128729109244
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2187992385211122,
      "coreWealth": 1.17023611357955
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2191187373050225,
      "coreWealth": 1.18782030079859
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341889637248205,
      "coreWealth": 1.196013700134356
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2508556910144173,
      "coreWealth": 1.2231702543743141
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.273687423158789,
      "coreWealth": 1.229418958521561
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2764689072353614,
      "coreWealth": 1.2199529393527524
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555862686862793,
      "coreWealth": 1.1976500264738306
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3346756699130964,
      "coreWealth": 1.2751996281129163
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3712196689440894,
      "coreWealth": 1.2970653174319027
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3903452595567694,
      "coreWealth": 1.3265135918612196
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.464352710886536,
      "coreWealth": 1.4037199884477385
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5123540961983137,
      "coreWealth": 1.4516375549701843
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.449552357132495,
      "coreWealth": 1.4054839795105776
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4017305854177573,
      "coreWealth": 1.3797705836588245
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4721337256318778,
      "coreWealth": 1.465778480684903
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5212862556361155,
      "coreWealth": 1.5395852380714168
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5512638733164208,
      "coreWealth": 1.5370515616279905
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.5825097105746182,
      "coreWealth": 1.5594436500345208
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6118003535138383,
      "coreWealth": 1.5781459155765871
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6663850790659247,
      "coreWealth": 1.6465182048679305
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7024714536615617,
      "coreWealth": 1.6761298135671254
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7333616384078898,
      "coreWealth": 1.6898530767618056
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7667173763949526,
      "coreWealth": 1.7116079098939048
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.797500757886179,
      "coreWealth": 1.7295299418759054
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7583158037454538,
      "coreWealth": 1.6739438543662766
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8213980026597099,
      "coreWealth": 1.7464943028964246
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.810209921881807,
      "coreWealth": 1.7190651808242683
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8572838602757669,
      "coreWealth": 1.7648630408465065
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8189115859661393,
      "coreWealth": 1.7159748789105085
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182449763622546,
      "coreWealth": 1.723015027827622
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8712236049980482,
      "coreWealth": 1.7612494834369365
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8766035821600062,
      "coreWealth": 1.725697680111902
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.86597189799649,
      "coreWealth": 1.7239300468974348
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.838210171761994,
      "coreWealth": 1.6707007937932181
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8768153847959357,
      "coreWealth": 1.7055705693190908
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8478910258246013,
      "coreWealth": 1.673981241999817
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7905764897312004,
      "coreWealth": 1.6122706384990058
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8234444483454637,
      "coreWealth": 1.6435631790551095
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.84916880704997,
      "coreWealth": 1.6788503258886585
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.8019157518756332,
      "coreWealth": 1.6444857869500964
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8557719453999995,
      "coreWealth": 1.718876116788954
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.862532001945461,
      "coreWealth": 1.6668162538857034
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.896997913072984,
      "coreWealth": 1.7121829294979152
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.943012574914032,
      "coreWealth": 1.7257743201045848
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9372879715059166,
      "coreWealth": 1.7324920671201305
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9779940861344558,
      "coreWealth": 1.7683773659875421
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.986589158740161,
      "coreWealth": 1.8075090530969988
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.992206628026504,
      "coreWealth": 1.7807221610142752
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9577652336919715,
      "coreWealth": 1.7351729170412922
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9438240227316401,
      "coreWealth": 1.7230627188535914
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746237271518225,
      "coreWealth": 1.7904250700964706
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.047174649824189,
      "coreWealth": 1.8643801953055377
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.0671768782842093,
      "coreWealth": 1.8480233330811533
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.1269416580941622,
      "coreWealth": 1.8970274444555355
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.203932749791781,
      "coreWealth": 1.954162831402009
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1728370721810495,
      "coreWealth": 1.9019715714425527
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.20861547151964,
      "coreWealth": 1.9407435288987158
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2651036259956916,
      "coreWealth": 1.9826935251750635
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2742154644311112,
      "coreWealth": 2.004950916244826
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2796369165589083,
      "coreWealth": 2.036307657708727
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.3261506560951553,
      "coreWealth": 2.092172845267005
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3630053771940505,
      "coreWealth": 2.076166288878558
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.426976818854724,
      "coreWealth": 2.1216254817389797
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4399294136102094,
      "coreWealth": 2.078305064714147
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4922082497878115,
      "coreWealth": 2.12385258707416
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.485542693560999,
      "coreWealth": 2.1215643547743754
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.4856775542550085,
      "coreWealth": 2.1062050827608316
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.478646423022151,
      "coreWealth": 2.109252160392576
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.4681284896415465,
      "coreWealth": 2.147604718275781
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.5354386637603685,
      "coreWealth": 2.224567300483521
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5867955969604237,
      "coreWealth": 2.2346954729314437
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.6394580372710745,
      "coreWealth": 2.286593490743099
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.830647962581742,
      "coreWealth": 2.4363971378402494
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.959608696893851,
      "coreWealth": 2.5292181436114354
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.0141787908654756,
      "coreWealth": 2.5431299535852787
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.033881930999724,
      "coreWealth": 2.581058538653113
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.237735819489202,
      "coreWealth": 2.763993046752598
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3970123812697066,
      "coreWealth": 2.8970694582495677
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.2833593745122065,
      "coreWealth": 2.733257255387669
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.479462700866058,
      "coreWealth": 2.9254646172203396
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.6655902225716495,
      "coreWealth": 3.0606347728768375
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.612680432463072,
      "coreWealth": 2.964438229774797
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.482868748426452,
      "coreWealth": 2.8805750037035596
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.566315523495524,
      "coreWealth": 3.014097475355662
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.539609671348053,
      "coreWealth": 3.0031315468530146
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.4537000635434856,
      "coreWealth": 2.9514780273880845
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.3049407519288887,
      "coreWealth": 2.831805742070158
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.3464390033212146,
      "cagr": 0.13434189949531428,
      "annVol": 0.10537012046963819,
      "sharpe": 1.2517218525533937,
      "mdd": -0.1454335868582156,
      "calmar": 0.9237336601364668
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900045329795394,
      "cagr": 0.11711543674202618,
      "annVol": 0.10244964398054257,
      "sharpe": 1.1347134458004373,
      "mdd": -0.1244042677420163,
      "calmar": 0.9414101209525597
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.0704108498233045,
      "cagr": 0.13938737702908988,
      "annVol": 0.10277774948028122,
      "sharpe": 1.3244430269412226,
      "mdd": -0.12730447199532824,
      "calmar": 1.0949134374023015
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954162270829654,
      "cagr": 0.11064123761432532,
      "annVol": 0.1010765352155966,
      "sharpe": 1.0914831939800305,
      "mdd": -0.10510085715452822,
      "calmar": 1.0527148931968382
    }
  ]
} as PdsCanonicalSummary;
