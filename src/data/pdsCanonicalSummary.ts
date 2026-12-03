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
  "markThrough": "2026-12-02",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V2_0",
  "coreSharedViewSha256": "402fada8984bb0c20edfde9937ade1d9ae800624a378356d9bb698c00464276d",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": false,
  "previewSignal": null,
  "previewHolding": null,
  "previewThrough": null,
  "adaptivePreviewAvailable": false,
  "adaptivePreviewState": null,
  "adaptivePreviewRiskBudget": null,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.28990449321173195,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.00904760547945016,
      "adaptiveDynamicFx": 0.009047605479450604
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.0669385996221421,
      "adaptiveDynamicFx": 0.06693859962214233
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.05251379746631346,
      "adaptiveDynamicFx": 0.05251379746631324
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.042237363595706845,
      "adaptiveDynamicFx": -0.042237363595706956
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.06845559038068716,
      "adaptiveDynamicFx": 0.06845559038068738
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.06351563659364778,
      "adaptiveDynamicFx": 0.06351563659364734
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.006210004617071219,
      "adaptiveDynamicFx": 0.0067300988283856
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.0480443088868423,
      "adaptiveDynamicFx": -0.030469263161039928
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.02599072593215368,
      "adaptiveDynamicFx": 0.02210679077332034
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.00848522186123113,
      "adaptiveDynamicFx": -0.008485221861230907
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.027697370468756533,
      "adaptiveDynamicFx": -0.027697370468756644
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04045461345826318,
      "adaptiveDynamicFx": -0.04045461345826329
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0067016423723314,
      "coreWealth": 0.9949142592881106
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0120134948417272,
      "coreWealth": 1.0124838544693338
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.024004021249485,
      "coreWealth": 1.022549145081861
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0358652596874622,
      "coreWealth": 1.024440115777249
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0435479221167263,
      "coreWealth": 1.0425564884520995
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0339647404258725,
      "coreWealth": 1.05332270531032
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0343537583278688,
      "coreWealth": 1.0662903464537627
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0913974683377237,
      "coreWealth": 1.1222616065444275
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0573999095736308,
      "coreWealth": 1.0811416647532668
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0353580229160133,
      "coreWealth": 1.0742172961311898
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0512005963888547,
      "coreWealth": 1.0838474702814618
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0703814950560995,
      "coreWealth": 1.094010642508384
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.1029889139359665,
      "coreWealth": 1.0905060963391746
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.107954887826555,
      "coreWealth": 1.1007255498122264
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1351796866986201,
      "coreWealth": 1.126413055443244
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.129511114506547,
      "coreWealth": 1.1226409271761582
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.1046102016972186,
      "coreWealth": 1.0857734788810982
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0989598920267751,
      "coreWealth": 1.0903654273463974
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.082794031535712,
      "coreWealth": 1.074941705438392
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.1019242856145142,
      "coreWealth": 1.097798491268816
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.1082350358396273,
      "coreWealth": 1.101337549617322
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1366819921979494,
      "coreWealth": 1.1202488123744043
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1703553072470505,
      "coreWealth": 1.1391842225133502
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1420221912186732,
      "coreWealth": 1.1000044982257398
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1677458670923329,
      "coreWealth": 1.1409365796603832
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1893285593714296,
      "coreWealth": 1.1470717180865644
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.237268135970535,
      "coreWealth": 1.1831828590168876
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2245830264128004,
      "coreWealth": 1.1757894461139133
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2266201613457972,
      "coreWealth": 1.195129140772806
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2440092841535302,
      "coreWealth": 1.2055302637381973
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2641018167561773,
      "coreWealth": 1.236123200992707
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2847270809279072,
      "coreWealth": 1.240074920345604
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.284152975269536,
      "coreWealth": 1.2272967934265517
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2574809021195794,
      "coreWealth": 1.1994572362515585
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3358194693748506,
      "coreWealth": 1.2762924573905796
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3759468118841474,
      "coreWealth": 1.301536820646858
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3969914820497011,
      "coreWealth": 1.3328546818968103
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.471767570100501,
      "coreWealth": 1.4108278293475351
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5273572847554409,
      "coreWealth": 1.4660384099079085
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4632308536175966,
      "coreWealth": 1.4187466309622518
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4160905090435894,
      "coreWealth": 1.3939055396971884
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.493405107917845,
      "coreWealth": 1.4869580337827784
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5442360255809753,
      "coreWealth": 1.5628110622010551
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5790679041600748,
      "coreWealth": 1.5646008585354376
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.610371542300012,
      "coreWealth": 1.586899378281975
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6398042578926657,
      "coreWealth": 1.6055650976231086
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6891190687471964,
      "coreWealth": 1.668981156768865
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.724438729287289,
      "coreWealth": 1.6977571985784494
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7581284248991411,
      "coreWealth": 1.7139981999873228
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7890649482754057,
      "coreWealth": 1.733258390784944
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.8236847021925553,
      "coreWealth": 1.7547237647300016
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7709696857049004,
      "coreWealth": 1.6859905458051916
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8382091068469375,
      "coreWealth": 1.7626140623589441
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8254190482181194,
      "coreWealth": 1.7335085220077746
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8731149087495547,
      "coreWealth": 1.7799063161082032
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8172035506663546,
      "coreWealth": 1.7143635055544086
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8140445049355483,
      "coreWealth": 1.7190345546316173
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8611634350804835,
      "coreWealth": 1.7517805621261566
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.860910051523355,
      "coreWealth": 1.7112661349150955
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8492853696290792,
      "coreWealth": 1.7085137334674902
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.832120060584467,
      "coreWealth": 1.6651656522001166
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8649387593498958,
      "coreWealth": 1.6947775936286285
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8374011331467295,
      "coreWealth": 1.6644785801393813
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7890598886758287,
      "coreWealth": 1.610905060783722
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.810095797125346,
      "coreWealth": 1.6315313611100442
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.8373267275464886,
      "coreWealth": 1.668098966165404
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.7925384814567435,
      "coreWealth": 1.6359277908794165
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.840307084859598,
      "coreWealth": 1.7045520617787173
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8537121764449702,
      "coreWealth": 1.6589232198410313
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8843343961801242,
      "coreWealth": 1.7007531554839677
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.93035298515415,
      "coreWealth": 1.714530134043864
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9254730314149635,
      "coreWealth": 1.72192611601625
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9667200446003457,
      "coreWealth": 1.7582980841474856
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9700851639393528,
      "coreWealth": 1.7924928028152158
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9764856219035714,
      "coreWealth": 1.7666700322828954
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9496665286830621,
      "coreWealth": 1.7279950116659613
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.940401731094055,
      "coreWealth": 1.72002909900694
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.965593923278213,
      "coreWealth": 1.7822375926489709
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.040754685174718,
      "coreWealth": 1.858533476293043
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.059507404784271,
      "coreWealth": 1.8411669454496868
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.1115412167067533,
      "coreWealth": 1.8832917315564746
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.1828807987333976,
      "coreWealth": 1.9354966809531524
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.138854931550786,
      "coreWealth": 1.8722256386972904
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.1744602810173994,
      "coreWealth": 1.9107308509109526
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.234060755987722,
      "coreWealth": 1.95552103882112
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2392912105301574,
      "coreWealth": 1.9741616546497818
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2481924441904853,
      "coreWealth": 2.008219579554128
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.291229760074308,
      "coreWealth": 2.060764496802662
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.323998155530489,
      "coreWealth": 2.041894052589
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.3935230941443795,
      "coreWealth": 2.092380754614624
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4020157328112006,
      "coreWealth": 2.046010608002822
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.44421587629664,
      "coreWealth": 2.0829536266410904
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.435915271487888,
      "coreWealth": 2.0792042818766534
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.4189470019282995,
      "coreWealth": 2.049661856450023
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4160350056987308,
      "coreWealth": 2.0559717626609664
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.3983015297794044,
      "coreWealth": 2.086845844055032
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.4645463767848113,
      "coreWealth": 2.1623671511695517
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5098652642851675,
      "coreWealth": 2.168236466134579
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.561545020618066,
      "coreWealth": 2.219096529546055
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.7430715503008143,
      "coreWealth": 2.3610183118456045
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.8740364367274127,
      "coreWealth": 2.4560899245904864
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 2.916708445338931,
      "coreWealth": 2.460892046515521
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 2.943097672650938,
      "coreWealth": 2.5038243250233227
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.1401045094093774,
      "coreWealth": 2.6806470675712197
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.305003321639559,
      "coreWealth": 2.8186014968119064
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.16540869465845,
      "coreWealth": 2.6350683230427148
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.3820986156474544,
      "coreWealth": 2.843602786592264
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.5969147622427973,
      "coreWealth": 3.00329325645979
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.574577904962058,
      "coreWealth": 2.933172638675172
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.402839779955979,
      "coreWealth": 2.814385473520334
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.491282056067845,
      "coreWealth": 2.950682395211764
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.4616577532419743,
      "coreWealth": 2.9369943492131254
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.365778936014388,
      "coreWealth": 2.8763420076785353
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.2296176501719613,
      "coreWealth": 2.7672658885368464
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.2822257420276237,
      "cagr": 0.13205066558714473,
      "annVol": 0.1094045975474947,
      "sharpe": 1.191013358622575,
      "mdd": -0.15167450471539745,
      "calmar": 0.8706187360553775
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8345495804070748,
      "cagr": 0.11485899821221346,
      "annVol": 0.10685751111088401,
      "sharpe": 1.0732767770851117,
      "mdd": -0.13428074304828097,
      "calmar": 0.8553646308831909
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.9688031074814982,
      "cagr": 0.12915293138393724,
      "annVol": 0.10740921578575392,
      "sharpe": 1.1876269979525187,
      "mdd": -0.12686955353548002,
      "calmar": 1.0179978393935047
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7073041553106916,
      "cagr": 0.10066500160645764,
      "annVol": 0.1057222603328733,
      "sharpe": 0.9624920756271038,
      "mdd": -0.1062733179014288,
      "calmar": 0.9472274282414612
    }
  ]
} as PdsCanonicalSummary;
