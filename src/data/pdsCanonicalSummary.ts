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
  "markThrough": "2026-12-28",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "e7c71ed51e5c7fe1f1a93fb1c61af061ac830aaf6876b02df83304aecb826b29",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-28",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.25038873703065956,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.006536823680724169,
      "adaptiveDynamicFx": 0.006536823680724169
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06719239905133234,
      "adaptiveDynamicFx": 0.06719239905133234
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.049193820378652164,
      "adaptiveDynamicFx": 0.049193820378652164
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.03345676376698947,
      "adaptiveDynamicFx": -0.0069316490856584645
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.059726436688634976,
      "adaptiveDynamicFx": 0.05551314023583864
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.05349318802711389,
      "adaptiveDynamicFx": 0.05349318802711389
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.014434176805080967,
      "adaptiveDynamicFx": -0.002626899978944386
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.0359322338457142,
      "adaptiveDynamicFx": -0.02565245002522798
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.02395919096079968,
      "adaptiveDynamicFx": 0.021279866742202946
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488346139665647,
      "adaptiveDynamicFx": -0.007488346139665647
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.024270948419380378,
      "adaptiveDynamicFx": -0.024270948419380156
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.043072429582070026,
      "adaptiveDynamicFx": -0.043072429582070026
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066886303954374,
      "coreWealth": 0.9949013996673363
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0101605795668498,
      "coreWealth": 1.0106300780038275
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0226183711187682,
      "coreWealth": 1.0211654636439529
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.031627120289347,
      "coreWealth": 1.0202487212159572
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.040650082451037,
      "coreWealth": 1.0396614019094235
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0332582909543175,
      "coreWealth": 1.0526030296391409
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0341729684568006,
      "coreWealth": 1.0661039745353516
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0852904111633417,
      "coreWealth": 1.11598184505092
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0524900255880667,
      "coreWealth": 1.076121539351481
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0318098760663656,
      "coreWealth": 1.070535979494101
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474759979094956,
      "coreWealth": 1.080007197879091
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.067443138088738,
      "coreWealth": 1.0910074200044169
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996196501666449,
      "coreWealth": 1.0871749634200694
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028352832984354,
      "coreWealth": 1.0956393503911568
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1285935841575077,
      "coreWealth": 1.119877815274905
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.126206421276822,
      "coreWealth": 1.1193563345556858
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.0992262550814131,
      "coreWealth": 1.0804813437567171
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0943901314425373,
      "coreWealth": 1.0858314047779183
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0694850257947086,
      "coreWealth": 1.0617292154243567
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.090735324527308,
      "coreWealth": 1.0866514235793605
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973451119469746,
      "coreWealth": 1.0905154029538526
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1234235577976839,
      "coreWealth": 1.1071820571229032
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1539744449323204,
      "coreWealth": 1.123239645866796
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1341612506898622,
      "coreWealth": 1.0924327802604807
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1586699383151797,
      "coreWealth": 1.1320690174381103
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1808531608658777,
      "coreWealth": 1.1388974504726033
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2331167412748243,
      "coreWealth": 1.1792129361665566
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.218799348209865,
      "coreWealth": 1.17023621889775
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.219118838446819,
      "coreWealth": 1.1878203993437748
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341891324589638,
      "coreWealth": 1.1960138636493083
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2508558721710215,
      "coreWealth": 1.223170431521345
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2736875910577945,
      "coreWealth": 1.2294191205850464
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2764694744731797,
      "coreWealth": 1.2199534814759836
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555863789645836,
      "coreWealth": 1.1976501316635915
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3346755962661023,
      "coreWealth": 1.2751995577477966
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3712198323875862,
      "coreWealth": 1.2970654720365216
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3903453404191164,
      "coreWealth": 1.3265136690111248
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.4643528893308255,
      "coreWealth": 1.4037201595033981
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.512354353805197,
      "coreWealth": 1.451637802234917
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4495524702989295,
      "coreWealth": 1.4054840892366007
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.401730702832297,
      "coreWealth": 1.3797706992339087
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4721339078906341,
      "coreWealth": 1.465778662156846
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5212864317631336,
      "coreWealth": 1.539585416317004
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5512641667221914,
      "coreWealth": 1.5370518523456493
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.582510069868759,
      "coreWealth": 1.5594440040917275
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6118007550188338,
      "coreWealth": 1.5781463086981486
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.666385364007633,
      "coreWealth": 1.646518486412526
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.702471903900916,
      "coreWealth": 1.6761302568401135
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7333620187341297,
      "coreWealth": 1.6898534475415996
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7667177283856403,
      "coreWealth": 1.7116082509048989
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.797501380604385,
      "coreWealth": 1.7295305410466064
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.758316464837362,
      "coreWealth": 1.6739444837360065
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.821398364756625,
      "coreWealth": 1.746494650102364
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8102102814846674,
      "coreWealth": 1.7190655223209934
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8572842717658828,
      "coreWealth": 1.7648634318603518
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8189119871913573,
      "coreWealth": 1.715975257429402
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182457308389652,
      "coreWealth": 1.7230157427888808
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8712241106086023,
      "coreWealth": 1.7612499593321373
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.876604099186804,
      "coreWealth": 1.725698155562318
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8659725791796882,
      "coreWealth": 1.7239306762274866
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8382107452328444,
      "coreWealth": 1.6707013150057686
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8768157742296194,
      "coreWealth": 1.705570923219983
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.847891509405654,
      "coreWealth": 1.6739816800698155
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7905772767142207,
      "coreWealth": 1.6122713471141532
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8234448934052647,
      "coreWealth": 1.6435635802101365
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.8491692938110895,
      "coreWealth": 1.6788507678164395
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.8019160773637275,
      "coreWealth": 1.6444860840009148
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8557729201184145,
      "coreWealth": 1.7188770196047403
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8625326453024293,
      "coreWealth": 1.666816829638419
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8969983483528796,
      "coreWealth": 1.71218332237068
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9430130658041782,
      "coreWealth": 1.7257747561108299
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9372884989936419,
      "coreWealth": 1.7324925388457184
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9779945833866832,
      "coreWealth": 1.76837781054377
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9865899983084578,
      "coreWealth": 1.807509816982824
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.992207211479179,
      "coreWealth": 1.780722682530014
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9577661113036409,
      "coreWealth": 1.7351736948710221
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9438247715152122,
      "coreWealth": 1.7230633825973498
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746243339527016,
      "coreWealth": 1.7904256202931959
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0471754320239204,
      "coreWealth": 1.8643809076618043
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.0671776619124875,
      "coreWealth": 1.8480240336324028
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.126942403914698,
      "coreWealth": 1.8970281096557395
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.2039335156055966,
      "coreWealth": 1.9541635104267634
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1728377214980084,
      "coreWealth": 1.9019721398157718
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.2086161920674425,
      "coreWealth": 1.9407441620548755
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2651042638179053,
      "coreWealth": 1.9826940834744542
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.274215986246084,
      "coreWealth": 2.004951376277494
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.279637492293742,
      "coreWealth": 2.036308171989419
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.326151311161911,
      "coreWealth": 2.0921734344433225
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.363005930680298,
      "coreWealth": 2.0761667751785495
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.4269774144367946,
      "coreWealth": 2.121626002387588
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4399299058544535,
      "coreWealth": 2.078305484002389
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.492208993732258,
      "coreWealth": 2.123853221061448
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.48554343291597,
      "coreWealth": 2.1215649858595587
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.485678033499625,
      "coreWealth": 2.1062054888422486
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.478647115476907,
      "coreWealth": 2.1092527496503624
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.468129197770782,
      "coreWealth": 2.1476053344437447
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.5354393272958125,
      "coreWealth": 2.224567882662568
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.586796281156678,
      "coreWealth": 2.2346960639987423
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.6394588427813264,
      "coreWealth": 2.2865941885660934
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.830648663936747,
      "coreWealth": 2.436397741510984
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.959609527739003,
      "coreWealth": 2.529218853633896
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.0141795747880074,
      "coreWealth": 2.543130614998231
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.0338827352104367,
      "coreWealth": 2.581059222831006
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.237736594629644,
      "coreWealth": 2.763993708475152
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3970132270992437,
      "coreWealth": 2.8970701795972302
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.283360158046846,
      "coreWealth": 2.7332579076469905
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.4794635606524174,
      "coreWealth": 2.925465340112011
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.6655911591358885,
      "coreWealth": 3.060635554873988
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.6126813682497794,
      "coreWealth": 2.9644389976483945
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.4828696565157737,
      "coreWealth": 2.880575754756676
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.56631639570781,
      "coreWealth": 3.0140982125122213
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.539610584093185,
      "coreWealth": 3.0031323212586654
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.4537008781819667,
      "coreWealth": 2.9514787235653897
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.3049415903089403,
      "coreWealth": 2.831806460427809
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.3464395821261195,
      "cagr": 0.13434191996991363,
      "annVol": 0.10537013874848368,
      "sharpe": 1.2517218252828162,
      "mdd": -0.14543359681388357,
      "calmar": 0.9237337376853552
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900050328388978,
      "cagr": 0.11711545690569247,
      "annVol": 0.10244965723598799,
      "sharpe": 1.1347134886621082,
      "mdd": -0.1244042707036831,
      "calmar": 0.9414102606223885
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.070410919135154,
      "cagr": 0.13938738386854577,
      "annVol": 0.10277769026041392,
      "sharpe": 1.3244437889944316,
      "mdd": -0.12730444935392948,
      "calmar": 1.094913685860449
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954162871887258,
      "cagr": 0.11064124428122524,
      "annVol": 0.1010765014814337,
      "sharpe": 1.0914835837237395,
      "mdd": -0.10510086255629292,
      "calmar": 1.052714902524847
    }
  ]
} as PdsCanonicalSummary;
