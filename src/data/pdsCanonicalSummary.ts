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
  "markThrough": "2026-12-22",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "f30283a7f1d54e6dfc970508228442944a72d9d4539c559d443bb09df775ccc3",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-22",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.266220462408764,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.006536810580748176,
      "adaptiveDynamicFx": 0.006536810580748176
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06719239459802928,
      "adaptiveDynamicFx": 0.06719239459802928
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.04919381529559397,
      "adaptiveDynamicFx": 0.04919381529559397
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.03345673710721986,
      "adaptiveDynamicFx": -0.006931600868910204
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.059726414597338184,
      "adaptiveDynamicFx": 0.05551306075357654
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.05349317995102676,
      "adaptiveDynamicFx": 0.0534931799510272
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.014434153733937638,
      "adaptiveDynamicFx": -0.0026269205052213973
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.03593224977359977,
      "adaptiveDynamicFx": -0.025652385663668564
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.02395919628325127,
      "adaptiveDynamicFx": 0.02127980567894827
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488342844979012,
      "adaptiveDynamicFx": -0.007488342844978568
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.024270935010761496,
      "adaptiveDynamicFx": -0.024270935010761385
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.043072443981492015,
      "adaptiveDynamicFx": -0.04307244398149146
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066886663489083,
      "coreWealth": 0.9949014351998311
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0101604697563589,
      "coreWealth": 1.0106299681422994
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0226181817293176,
      "coreWealth": 1.0211652745235817
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0316270270450896,
      "coreWealth": 1.020248629000144
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0406501859916852,
      "coreWealth": 1.0396615053517022
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0332584054721694,
      "coreWealth": 1.0526031463010048
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.034173210298444,
      "coreWealth": 1.0661042238440717
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.085290531368507,
      "coreWealth": 1.115981968655425
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0524900664390602,
      "coreWealth": 1.0761215811197018
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.031810148748472,
      "coreWealth": 1.0705362624105705
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474762561470579,
      "coreWealth": 1.0800074641366744
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.067443035505901,
      "coreWealth": 1.0910073151570205
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996196026419023,
      "coreWealth": 1.0871749164331788
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028352327449102,
      "coreWealth": 1.0956393001674916
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1285936364528941,
      "coreWealth": 1.119877867166433
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.126206360638798,
      "coreWealth": 1.1193562742864918
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.099226128083607,
      "coreWealth": 1.0804812189245847
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.094390139412179,
      "coreWealth": 1.0858314126852362
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0694851700452277,
      "coreWealth": 1.0617293586287861
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.0907352814351732,
      "coreWealth": 1.0866513806485725
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973451206114184,
      "coreWealth": 1.0905154115643734
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1234235147191416,
      "coreWealth": 1.1071820146671578
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1539745369762002,
      "coreWealth": 1.1232397354591952
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1341612565968204,
      "coreWealth": 1.0924327859501104
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1586700057260773,
      "coreWealth": 1.1320690833013805
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1808529811039967,
      "coreWealth": 1.1388972770976635
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2331167114164916,
      "coreWealth": 1.1792129076134377
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.218799599281265,
      "coreWealth": 1.1702364599651973
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2191189900805568,
      "coreWealth": 1.1878205470846204
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341893491512896,
      "coreWealth": 1.196014073639026
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2508560162107325,
      "coreWealth": 1.2231705723729978
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2736877985670536,
      "coreWealth": 1.2294193208820856
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2764693285486077,
      "coreWealth": 1.219953342012259
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555865565679198,
      "coreWealth": 1.1976503010718176
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.33467580006494,
      "coreWealth": 1.2751997524649177
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.371219937487717,
      "coreWealth": 1.2970655714529322
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3903454428261397,
      "coreWealth": 1.3265137667165767
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.464353096984304,
      "coreWealth": 1.4037203585588165
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5123543556349008,
      "coreWealth": 1.4516378039911662
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4495525800381195,
      "coreWealth": 1.4054841956395707
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4017307896305218,
      "coreWealth": 1.3797707846723248
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4721338824983705,
      "coreWealth": 1.465778636874204
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.521286317497982,
      "coreWealth": 1.5395853006774023
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.551264080341878,
      "coreWealth": 1.5370517667567345
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.5825099631115505,
      "coreWealth": 1.5594438988905754
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6118006319574198,
      "coreWealth": 1.5781461882062642
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.666385051196567,
      "coreWealth": 1.6465181773308402
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7024717219557852,
      "coreWealth": 1.6761300777101495
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7333619306683392,
      "coreWealth": 1.6898533616863254
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7667178074262506,
      "coreWealth": 1.7116083274799887
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.79750119477146,
      "coreWealth": 1.729530362240784
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7583162097489946,
      "coreWealth": 1.6739442408879353
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.821398190030438,
      "coreWealth": 1.7464944825616693
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.810210201825946,
      "coreWealth": 1.7190654466731208
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8572841410346055,
      "coreWealth": 1.764863307634432
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.818911776419209,
      "coreWealth": 1.715975058585374
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182453436169292,
      "coreWealth": 1.7230153758474671
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8712237920690171,
      "coreWealth": 1.7612496595135205
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8766037444385897,
      "coreWealth": 1.7256978293409624
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8659717523785453,
      "coreWealth": 1.7239299123642535
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8382104573617042,
      "coreWealth": 1.6707010533672764
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.87681502886197,
      "coreWealth": 1.7055702458613409
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.847890943325935,
      "coreWealth": 1.6739811672653204
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7905768816594323,
      "coreWealth": 1.6122709913989777
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8234450155626452,
      "coreWealth": 1.6435636903167967
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.8491687655698839,
      "coreWealth": 1.6788502882291185
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.801915638025493,
      "coreWealth": 1.6444856830468326
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8557723597375406,
      "coreWealth": 1.7188765005618185
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.862532166924213,
      "coreWealth": 1.6668164015284175
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.896998049825428,
      "coreWealth": 1.7121830529272652
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9430125403477525,
      "coreWealth": 1.725774289402994
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9372880845283198,
      "coreWealth": 1.7324921681946437
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9779941399076821,
      "coreWealth": 1.7683774140621913
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9865893106437498,
      "coreWealth": 1.8075091913073194
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.992206781890718,
      "coreWealth": 1.780722298544904
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9577652610267928,
      "coreWealth": 1.73517294126823
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9438238001966974,
      "coreWealth": 1.723062521592088
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746241536059628,
      "coreWealth": 1.7904254567697317
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0471744635417815,
      "coreWealth": 1.864380025656496
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.067176713662231,
      "coreWealth": 1.8480231859117244
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.126941561019433,
      "coreWealth": 1.8970273578742187
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.203932542402655,
      "coreWealth": 1.954162647516131
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.172836935944806,
      "coreWealth": 1.9019714521895035
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.2086150691380064,
      "coreWealth": 1.9407431753199482
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.265103303273164,
      "coreWealth": 1.9826932426891555
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.274214937149074,
      "coreWealth": 2.0049504513923915
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2796364533727176,
      "coreWealth": 2.0363072439631993
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.3261503020321403,
      "coreWealth": 2.092172526817718
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3630050013724078,
      "coreWealth": 2.0761659586769317
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.4269764122329516,
      "coreWealth": 2.121625126276537
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.439928740132562,
      "coreWealth": 2.0783044910532893
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.492207616634169,
      "coreWealth": 2.123852047502477
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.4855419804348875,
      "coreWealth": 2.121563746077153
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.4856766824030454,
      "coreWealth": 2.1062043440089258
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4786456739138014,
      "coreWealth": 2.109251522924325
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.46812769958444,
      "coreWealth": 2.1476040308195294
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.5354379134017706,
      "coreWealth": 2.2245666421267583
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.586794639623626,
      "coreWealth": 2.2346946459019725
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.639457303180179,
      "coreWealth": 2.2865928547915404
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.8306470782487065,
      "coreWealth": 2.4363963766765533
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.9596079179517822,
      "coreWealth": 2.5292174779442482
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.0141780051374165,
      "coreWealth": 2.543129290648977
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.0338811158136574,
      "coreWealth": 2.581057845138009
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.237734852910918,
      "coreWealth": 2.763992221603237
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3970113832411246,
      "coreWealth": 2.8970686071022085
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.283358466441793,
      "coreWealth": 2.7332564994576107
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.479461695480176,
      "coreWealth": 2.925463771911433
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.6655891660892017,
      "coreWealth": 3.0606338907523507
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.612679488540414,
      "coreWealth": 2.964437455225139
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.482867786806219,
      "coreWealth": 2.880574208376664
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.566314499738922,
      "coreWealth": 3.014096610120337
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.539608714071857,
      "coreWealth": 3.0031307346656284
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.453699101009094,
      "coreWealth": 2.9514772048212596
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.3049398399519503,
      "coreWealth": 2.831804960651758
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.346437528831773,
      "cagr": 0.1343418473368263,
      "annVol": 0.10537011737211766,
      "sharpe": 1.251721448691625,
      "mdd": -0.14543360039310627,
      "calmar": 0.9237332155272302
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900032596017287,
      "cagr": 0.11711538537563282,
      "annVol": 0.1024496433923797,
      "sharpe": 1.1347130017315326,
      "mdd": -0.12440428426882588,
      "calmar": 0.9414095829895822
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.070410087274006,
      "cagr": 0.1393873017833258,
      "annVol": 0.1027776794709697,
      "sharpe": 1.3244432142607676,
      "mdd": -0.1273044365835745,
      "calmar": 1.0949131509004324
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954155658164355,
      "cagr": 0.11064116426697135,
      "annVol": 0.1010764903944493,
      "sharpe": 1.091482977660582,
      "mdd": -0.10510086521724471,
      "calmar": 1.0527141145629466
    }
  ]
} as PdsCanonicalSummary;
