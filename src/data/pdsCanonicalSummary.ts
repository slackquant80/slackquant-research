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
  "markThrough": "2026-12-01",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V2_0",
  "coreSharedViewSha256": "a7cfa81e4d2a082c713ffa356a9995d82954e1116fbb81fdb6e700568c7adde9",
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
  "previewFxZscore": -0.3291182516929563,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.009047613331879756,
      "adaptiveDynamicFx": 0.009047613331879978
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06693861781834087,
      "adaptiveDynamicFx": 0.0669386178183411
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.0525137781261622,
      "adaptiveDynamicFx": 0.05251377812616198
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.04223736113251941,
      "adaptiveDynamicFx": -0.042237361132519524
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.06845561251812637,
      "adaptiveDynamicFx": 0.0684556125181266
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.06351562846837622,
      "adaptiveDynamicFx": 0.06351562846837555
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.006210017568424431,
      "adaptiveDynamicFx": 0.006730118892023462
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.04804430580222596,
      "adaptiveDynamicFx": -0.03046932493790344
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.02599071779400064,
      "adaptiveDynamicFx": 0.022106855351605503
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.008485219298193014,
      "adaptiveDynamicFx": -0.008485219298192459
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.027697370468757088,
      "adaptiveDynamicFx": -0.027697370468757088
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04045461345826329,
      "adaptiveDynamicFx": -0.04045461345826307
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0067017974870662,
      "coreWealth": 0.9949144125866206
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.012013794879779,
      "coreWealth": 1.012484154646837
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0240038164369698,
      "coreWealth": 1.0225489405603394
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0358652971344284,
      "coreWealth": 1.0244401528111915
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0435479256214313,
      "coreWealth": 1.0425564919534744
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0339649226925918,
      "coreWealth": 1.0533228909894512
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0343538297219013,
      "coreWealth": 1.0662904200521492
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0913975924559014,
      "coreWealth": 1.122261734172602
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.057399999182395,
      "coreWealth": 1.0811417563740136
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.035358521685433,
      "coreWealth": 1.0742178136205274
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0512007046063523,
      "coreWealth": 1.083847581859843
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0703818784388726,
      "coreWealth": 1.0940110343545024
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.1029893160078108,
      "coreWealth": 1.0905064938606654
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1079553862152853,
      "coreWealth": 1.1007260449490008
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1351801597419908,
      "coreWealth": 1.1264135248334517
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1295116871072826,
      "coreWealth": 1.1226414962940818
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.1046106473642294,
      "coreWealth": 1.0857739169482274
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.098960649206906,
      "coreWealth": 1.0903661786049652
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0827946087713516,
      "coreWealth": 1.0749422784879685
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.1019249377397826,
      "coreWealth": 1.097799140952414
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.108235892303571,
      "coreWealth": 1.101338400750763
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.136682621101875,
      "coreWealth": 1.1202494321861727
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1703560367280819,
      "coreWealth": 1.1391849325654821
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1420228962829915,
      "coreWealth": 1.1000051773490762
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.167746678833264,
      "coreWealth": 1.1409373727652414
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1893294320531003,
      "coreWealth": 1.1470725597618565
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.237268845547936,
      "coreWealth": 1.1831835375762014
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2245838436259202,
      "coreWealth": 1.1757902307651287
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2266208339923548,
      "coreWealth": 1.1951297961505054
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2440100915610435,
      "coreWealth": 1.2055310461714164
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2641028040740472,
      "coreWealth": 1.2361241664580729
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2847279853436433,
      "coreWealth": 1.2400757933273336
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2841540085147634,
      "coreWealth": 1.2272977809245957
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2574817402542824,
      "coreWealth": 1.1994580357123927
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3358203559122837,
      "coreWealth": 1.2762933044219797
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3759477824879223,
      "coreWealth": 1.301537738761232
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3969924389247912,
      "coreWealth": 1.3328555948411311
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.4717685872928166,
      "coreWealth": 1.410828804422166
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.527358166366807,
      "coreWealth": 1.4660392561251825
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4632316695440126,
      "coreWealth": 1.4187474220833831
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4160915856522018,
      "coreWealth": 1.393906599439269
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4934060680101826,
      "coreWealth": 1.4869589897303634
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5442369625548826,
      "coreWealth": 1.5628120104454655
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5790689502033848,
      "coreWealth": 1.5646018949951408
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.6103725610333104,
      "coreWealth": 1.5869003821665986
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.639805319602423,
      "coreWealth": 1.605566137164329
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6891201447628772,
      "coreWealth": 1.6689822199561313
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7244399851844145,
      "coreWealth": 1.6977584350435884
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7581295892504412,
      "coreWealth": 1.7139993351126033
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7890662238990858,
      "coreWealth": 1.7332596266179068
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.823686163111164,
      "coreWealth": 1.7547251704053304
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7709711577807756,
      "coreWealth": 1.6859919472442004
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8382104908092243,
      "coreWealth": 1.7626153894067595
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8254204685202342,
      "coreWealth": 1.7335098707971468
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8731163064751561,
      "coreWealth": 1.779907644281187
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8172049765319063,
      "coreWealth": 1.7143648507266973
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8140460493308528,
      "coreWealth": 1.719036018139752
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8611652723648715,
      "coreWealth": 1.7517822914310694
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8609123227067776,
      "coreWealth": 1.7112682234627206
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8492873140010897,
      "coreWealth": 1.7085155298296575
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.832122090810354,
      "coreWealth": 1.6651674974189303
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.864940807687503,
      "coreWealth": 1.6947794550713466
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8374030637042902,
      "coreWealth": 1.6644803290071932
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7890616444534,
      "coreWealth": 1.6109066417207178
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8100977738931543,
      "coreWealth": 1.6315331428713578
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.8373283931558828,
      "coreWealth": 1.6681004783631304
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.7925403573216212,
      "coreWealth": 1.6359295028535294
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8403086829489483,
      "coreWealth": 1.7045535419808584
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8537136130332477,
      "coreWealth": 1.658924505471923
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.884336259431198,
      "coreWealth": 1.7007548372078363
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9303549320590747,
      "coreWealth": 1.7145318632753426
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9254748708628195,
      "coreWealth": 1.7219277610111352
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.966722056397495,
      "coreWealth": 1.7582998827456489
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9700871275646488,
      "coreWealth": 1.7924945894304662
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9764878121954204,
      "coreWealth": 1.766671990062358
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.949668723595626,
      "coreWealth": 1.727996957023227
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9404038065444298,
      "coreWealth": 1.7200309387471173
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.965595916329476,
      "coreWealth": 1.7822393997825947
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0407566385718257,
      "coreWealth": 1.8585352552691863
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.059509286346112,
      "coreWealth": 1.841168627536112
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.111543156127894,
      "coreWealth": 1.8832934613336405
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.1828829496647066,
      "coreWealth": 1.9354985881211435
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1388570511847362,
      "coreWealth": 1.872227494098023
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.174462607572383,
      "coreWealth": 1.9107328952896907
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2340628693955087,
      "coreWealth": 1.9555228887320308
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.239293305416409,
      "coreWealth": 1.9741635015038497
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.248194476846372,
      "coreWealth": 2.008221395243589
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.2912317644083613,
      "coreWealth": 2.0607662995290865
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3240003896372783,
      "coreWealth": 2.0418960155033554
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.3935253437719717,
      "coreWealth": 2.092382721204155
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4020179642432717,
      "coreWealth": 2.046012508712132
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4442179674090583,
      "coreWealth": 2.0829554086809723
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.4359173769137845,
      "coreWealth": 2.079206078987812
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.418948988972586,
      "coreWealth": 2.0496635401449743
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4160370722267364,
      "coreWealth": 2.05597352121297
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.398303486018976,
      "coreWealth": 2.0868475462473297
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.46454835405226,
      "coreWealth": 2.1623688860032675
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5098673594377456,
      "coreWealth": 2.168238276106714
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.5615471419790956,
      "coreWealth": 2.2190983673060094
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.743073786027028,
      "coreWealth": 2.3610202361812944
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.8740389289331656,
      "coreWealth": 2.4560920543760765
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 2.9167108455881228,
      "coreWealth": 2.460894071659346
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 2.9431001175199043,
      "coreWealth": 2.5038264049822705
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.140107171487683,
      "coreWealth": 2.680649340136456
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.305006062783558,
      "coreWealth": 2.8186038345380044
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.165411328164603,
      "coreWealth": 2.6350705153247387
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.3821014995059264,
      "coreWealth": 2.8436052112844004
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.596917801790883,
      "coreWealth": 3.003295794372085
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.574580879049583,
      "coreWealth": 2.933175079106551
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.402842622181735,
      "coreWealth": 2.814387824238949
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.4912849444722576,
      "coreWealth": 2.9506848363677167
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.461660626085931,
      "coreWealth": 2.936996786636751
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.3657817292881194,
      "coreWealth": 2.876344394766534
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.2296203304448836,
      "coreWealth": 2.7672681851021275
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.2822281527749277,
      "cagr": 0.13205075235745367,
      "annVol": 0.1094045602861456,
      "sharpe": 1.1910144293824603,
      "mdd": -0.15167450821682693,
      "calmar": 0.8706192880393584
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8345516623427214,
      "cagr": 0.11485908366480224,
      "annVol": 0.10685746446800855,
      "sharpe": 1.0732779180871874,
      "mdd": -0.1342806900280875,
      "calmar": 0.8553656049933699
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.9688035749884532,
      "cagr": 0.12915297946097604,
      "annVol": 0.10740914599059567,
      "sharpe": 1.187628097380187,
      "mdd": -0.1268695259179159,
      "calmar": 1.01799843994481
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7073045607227575,
      "cagr": 0.10066504847053626,
      "annVol": 0.10572219953914377,
      "sharpe": 0.9624929721145197,
      "mdd": -0.10627329004293573,
      "calmar": 0.9472281175247922
    }
  ]
} as PdsCanonicalSummary;
