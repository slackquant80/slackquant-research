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
  "markThrough": "2026-12-16",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "615261b82c1c1a3da614002dcfa8bbf0d0d946eb3fad099c42c2daa932729c4e",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-16",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.14780025113849982,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.006536853827022071,
      "adaptiveDynamicFx": 0.006536853827022071
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06719239764812279,
      "adaptiveDynamicFx": 0.06719239764812279
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.04919380072815649,
      "adaptiveDynamicFx": 0.04919380072815649
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.03345673829845153,
      "adaptiveDynamicFx": -0.0069316777839498744
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.059726419704474676,
      "adaptiveDynamicFx": 0.05551314682340602
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.05349318195087949,
      "adaptiveDynamicFx": 0.05349318195087971
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.014434183886670504,
      "adaptiveDynamicFx": -0.002626948398095408
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.0359322310499367,
      "adaptiveDynamicFx": -0.025652372221147912
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.023959188331720283,
      "adaptiveDynamicFx": 0.02127983686801649
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488329078993328,
      "adaptiveDynamicFx": -0.007488329078993217
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.024270946152224915,
      "adaptiveDynamicFx": -0.024270946152224693
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04307244664177701,
      "adaptiveDynamicFx": -0.043072446641776785
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066885122229308,
      "coreWealth": 0.9949012828785025
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0101603176856233,
      "coreWealth": 1.0106298160008862
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0226180006889678,
      "coreWealth": 1.0211650937404497
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0316269538068215,
      "coreWealth": 1.0202485565696617
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0406501442918217,
      "coreWealth": 1.039661463691456
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.033258253631869,
      "coreWealth": 1.0526029916179391
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0341729157399366,
      "coreWealth": 1.0661039201908078
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0852902815688164,
      "coreWealth": 1.1159817117915296
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0524898026011447,
      "coreWealth": 1.0761213113578423
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0318100284980667,
      "coreWealth": 1.0705361376468994
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474759361772836,
      "coreWealth": 1.080007134229676
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0674428625694572,
      "coreWealth": 1.0910071384029252
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996193942171777,
      "coreWealth": 1.0871747103672489
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028349507553132,
      "coreWealth": 1.095639020017856
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.128593247873717,
      "coreWealth": 1.1198774815881252
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1262059831882592,
      "coreWealth": 1.1193558991317702
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.099225801872909,
      "coreWealth": 1.0804808982766956
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0943896931473265,
      "coreWealth": 1.085830969910412
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.069484893659821,
      "coreWealth": 1.0617290842476967
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.0907345578186736,
      "coreWealth": 1.086650659741413
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973444077051402,
      "coreWealth": 1.0905147030951095
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.123422757007398,
      "coreWealth": 1.107181267909758
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1539738873704903,
      "coreWealth": 1.1232391031549902
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1341605031976527,
      "coreWealth": 1.092432060270272
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1586691495679997,
      "coreWealth": 1.1320682467991052
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1808524948953332,
      "coreWealth": 1.1388968081639885
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2331160696234977,
      "coreWealth": 1.1792122938754341
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2187987721717677,
      "coreWealth": 1.1702356658119195
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.219118343536628,
      "coreWealth": 1.18781991713941
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341885908024346,
      "coreWealth": 1.1960133387470022
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2508553259340573,
      "coreWealth": 1.2231698973743494
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2736869231656656,
      "coreWealth": 1.2294184759062712
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2764687739685305,
      "coreWealth": 1.2199528119863434
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555858515509295,
      "coreWealth": 1.1976496285862674
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3346751885196073,
      "coreWealth": 1.2751991681713657
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3712192555929439,
      "coreWealth": 1.297064926434422
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3903447203692616,
      "coreWealth": 1.3265130774281653
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.464352251827983,
      "coreWealth": 1.4037195483968805
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5123534823621676,
      "coreWealth": 1.4516369657777444
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.449551767943892,
      "coreWealth": 1.4054834082341163
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4017299719309653,
      "coreWealth": 1.3797699797831309
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4721331040912171,
      "coreWealth": 1.4657778618274517
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5212855735545467,
      "coreWealth": 1.539584547785344
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5512633149858883,
      "coreWealth": 1.5370510084127487
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.5825091697165063,
      "coreWealth": 1.5594431170597498
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6117999259413291,
      "coreWealth": 1.5781454969318027
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6663844556889207,
      "coreWealth": 1.6465175889229111
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7024708466071685,
      "coreWealth": 1.6761292159054324
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.733361076709593,
      "coreWealth": 1.6898525291625175
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7667168704311225,
      "coreWealth": 1.7116074197126736
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.7975002340322976,
      "coreWealth": 1.7295294378310688
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7583151795246197,
      "coreWealth": 1.67394326009838
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8213972052804226,
      "coreWealth": 1.746493538308791
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8102093544553162,
      "coreWealth": 1.719064641967909
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8572831842692141,
      "coreWealth": 1.7648623984789
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8189109044147096,
      "coreWealth": 1.7159742359297572
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182443632554808,
      "coreWealth": 1.7230144468320994
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8712228455965716,
      "coreWealth": 1.7612487686664202
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8766028569223658,
      "coreWealth": 1.7256970131937925
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8659706147893074,
      "coreWealth": 1.7239288613707822
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.838209302527731,
      "coreWealth": 1.6707000037690976
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8768144859264095,
      "coreWealth": 1.705569752464422
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8478900398029816,
      "coreWealth": 1.6739803487752314
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7905758925200435,
      "coreWealth": 1.6122701007582168
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.823443501911924,
      "coreWealth": 1.643562325986447
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.849167734014548,
      "coreWealth": 1.678849351685622
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.8019147410446552,
      "coreWealth": 1.6444848644335066
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8557711676068311,
      "coreWealth": 1.7188753963717165
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8625312045552185,
      "coreWealth": 1.666815540285609
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8969970178470696,
      "coreWealth": 1.7121821214893724
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9430119031525261,
      "coreWealth": 1.7257737234492876
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.937287488740999,
      "coreWealth": 1.7324916353895932
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9779935574623964,
      "coreWealth": 1.768376893341189
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9865887777291382,
      "coreWealth": 1.8075087064320339
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9922060843555265,
      "coreWealth": 1.7807216750571815
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.95776476974424,
      "coreWealth": 1.735172505843101
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9438235762068017,
      "coreWealth": 1.7230623230408644
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746233072869739,
      "coreWealth": 1.7904246893978457
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.047174122068096,
      "coreWealth": 1.8643797146733683
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.0671764291509263,
      "coreWealth": 1.8480229315631331
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.1269411956244397,
      "coreWealth": 1.897027031977021
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.2039321864166315,
      "coreWealth": 1.9541623318737191
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1728364176837127,
      "coreWealth": 1.901970998534754
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.208614988830946,
      "coreWealth": 1.9407431047529358
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.265103050149625,
      "coreWealth": 1.9826930211247293
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.274214723931615,
      "coreWealth": 2.004950263419648
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2796361698359284,
      "coreWealth": 2.036306990691237
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.3261498766437403,
      "coreWealth": 2.0921721442173764
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.363004550258129,
      "coreWealth": 2.0761655623222546
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.426976062629118,
      "coreWealth": 2.1216248206583015
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4399285469742655,
      "coreWealth": 2.0783043265231878
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.492207403082263,
      "coreWealth": 2.123851865514181
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.4855419441578595,
      "coreWealth": 2.1215637151124787
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.4856766138175437,
      "coreWealth": 2.106204285893944
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4786455854310834,
      "coreWealth": 2.109251447628253
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.468127636251801,
      "coreWealth": 2.1476039757115966
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.5354379322315412,
      "coreWealth": 2.2245666586478077
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5867946869933633,
      "coreWealth": 2.2346946868240116
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.639457376347549,
      "coreWealth": 2.286592918177297
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.8306471282911856,
      "coreWealth": 2.4363964197491548
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.959607960414853,
      "coreWealth": 2.5292175142322852
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.0141779119141177,
      "coreWealth": 2.5431292119944033
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.0338811523329388,
      "coreWealth": 2.581057876206597
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.2377349011376384,
      "coreWealth": 2.763992262773472
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3970113866748006,
      "coreWealth": 2.8970686100305567
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.283358465713962,
      "coreWealth": 2.7332564988517336
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.479461711477434,
      "coreWealth": 2.9254637853616305
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.665589189900615,
      "coreWealth": 3.060633910634031
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.612679401480598,
      "coreWealth": 2.9644373837869384
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.48286777051725,
      "coreWealth": 2.8805741949045665
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.5663144553655517,
      "coreWealth": 3.014096572617881
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.5396087191246037,
      "coreWealth": 3.0031307389525814
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.4536990665027845,
      "coreWealth": 2.9514771753327294
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.304939797744088,
      "coreWealth": 2.8318049244863905
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.3464379972578895,
      "cagr": 0.13434186390690162,
      "annVol": 0.10537013297188491,
      "sharpe": 1.2517214181288958,
      "mdd": -0.1454335898248189,
      "calmar": 0.9237333965882452
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900036641373417,
      "cagr": 0.11711540169407186,
      "annVol": 0.102449641877521,
      "sharpe": 1.1347131602222658,
      "mdd": -0.12440429511021367,
      "calmar": 0.9414096321217499
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.0704108748702823,
      "cagr": 0.13938737950063973,
      "annVol": 0.10277772094013339,
      "sharpe": 1.3244433871876877,
      "mdd": -0.12730440851910196,
      "calmar": 1.094914002759965
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954162488031735,
      "cagr": 0.11064124002351972,
      "annVol": 0.10107652179394681,
      "sharpe": 1.091483347046009,
      "mdd": -0.10510084063720226,
      "calmar": 1.0527150815609778
    }
  ]
} as PdsCanonicalSummary;
