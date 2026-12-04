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
  "markThrough": "2026-12-03",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V2_0",
  "coreSharedViewSha256": "7a7dd79cb03920a8c0117bd67ffdd0401562a70edf52efa00f2db89b67adf5d0",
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
  "previewFxZscore": -0.31386904779783065,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.009047622435963909,
      "adaptiveDynamicFx": 0.009047622435963243
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06693863926805332,
      "adaptiveDynamicFx": 0.06693863926805355
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.05251376397033369,
      "adaptiveDynamicFx": 0.05251376397033369
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.04223735277165552,
      "adaptiveDynamicFx": -0.042237352771655856
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.06845559236621579,
      "adaptiveDynamicFx": 0.06845559236621557
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.06351563948923955,
      "adaptiveDynamicFx": 0.06351563948923955
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.006210005902124727,
      "adaptiveDynamicFx": 0.006730102135640514
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.04804430896451617,
      "adaptiveDynamicFx": -0.03046932494194654
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.025990727275213787,
      "adaptiveDynamicFx": 0.022106826405163815
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.00848521561803317,
      "adaptiveDynamicFx": -0.00848521561803317
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.027697370468756644,
      "adaptiveDynamicFx": -0.027697370468756755
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.040454613458262956,
      "adaptiveDynamicFx": -0.04045461345826318
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.006701682089228,
      "coreWealth": 0.9949142985399649
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.012013930240152,
      "coreWealth": 1.0124842900701212
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.024004228323434,
      "coreWealth": 1.0225493518616053
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0358654551944146,
      "coreWealth": 1.0244403091278425
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0435483962210725,
      "coreWealth": 1.0425569621060162
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0339651009219242,
      "coreWealth": 1.053323072555605
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0343540485539688,
      "coreWealth": 1.0662906456408496
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0913978633602222,
      "coreWealth": 1.122262012737951
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0574003581273452,
      "coreWealth": 1.0811421233783383
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.035358534018361,
      "coreWealth": 1.0742178264163358
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0512009231135704,
      "coreWealth": 1.0838478071531823
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.070382084481214,
      "coreWealth": 1.0940112449453172
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.1029898172574257,
      "coreWealth": 1.090506989437502
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1079558397460507,
      "coreWealth": 1.1007264955205025
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1351806387579118,
      "coreWealth": 1.1264140001500835
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1295119112844654,
      "coreWealth": 1.1226417191077185
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.1046112418333545,
      "coreWealth": 1.0857745012799749
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.098960396879019,
      "coreWealth": 1.0903659282504197
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0827947181366095,
      "coreWealth": 1.0749423870601182
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.1019252292400152,
      "coreWealth": 1.097799431361218
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.1082360690088218,
      "coreWealth": 1.1013385763562278
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.136682935621948,
      "coreWealth": 1.1202497421591833
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1703562385077777,
      "coreWealth": 1.139185128971006
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1420230320152913,
      "coreWealth": 1.1000053080874659
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.167746659531366,
      "coreWealth": 1.1409373539064815
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1893295525761682,
      "coreWealth": 1.1470726760027417
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2372691625697656,
      "coreWealth": 1.1831838407399105
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2245839995101784,
      "coreWealth": 1.175790380438172
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.226621216904987,
      "coreWealth": 1.195130169232623
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2440102835749387,
      "coreWealth": 1.2055312322460439
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2641028839333592,
      "coreWealth": 1.2361242445498446
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.284728237929709,
      "coreWealth": 1.240076037134482
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2841540207136126,
      "coreWealth": 1.227297792583339
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2574819412533924,
      "coreWealth": 1.1994582274368473
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3358205950475697,
      "coreWealth": 1.2762935329008815
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3759480963933046,
      "coreWealth": 1.3015380356908903
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3969927187768258,
      "coreWealth": 1.3328558618449775
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.471768673182218,
      "coreWealth": 1.4108288867552499
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5273586242219586,
      "coreWealth": 1.4660396955988089
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.46323194504258,
      "coreWealth": 1.4187476892064201
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4160914817758588,
      "coreWealth": 1.393906497190293
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.493406257509316,
      "coreWealth": 1.4869591784114276
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5442373308159074,
      "coreWealth": 1.562812383136167
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5790693922652697,
      "coreWealth": 1.5646023330069643
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.610373003048613,
      "coreWealth": 1.5869008177392587
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.639805707391681,
      "coreWealth": 1.6055665168565418
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6891203990608126,
      "coreWealth": 1.668982471222298
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7244403564794493,
      "coreWealth": 1.6977588005937372
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7581297500918516,
      "coreWealth": 1.7139994919167938
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7890665378984287,
      "coreWealth": 1.733259930822631
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.8236863678704236,
      "coreWealth": 1.7547253674218155
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7709711385319913,
      "coreWealth": 1.6859919289190648
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8382107052394983,
      "coreWealth": 1.7626155950187463
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8254206459887419,
      "coreWealth": 1.7335100393300549
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8731162840373634,
      "coreWealth": 1.779907622959933
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8172050978855008,
      "coreWealth": 1.7143649652125976
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.814045436329533,
      "coreWealth": 1.719035437244169
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.861164283923781,
      "coreWealth": 1.7517813610818869
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.860910983836386,
      "coreWealth": 1.7112669922567572
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8492864852239164,
      "coreWealth": 1.7085147641408136
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8321209022086018,
      "coreWealth": 1.665166417130117
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8649397274646542,
      "coreWealth": 1.6947784734104385
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8374020567183864,
      "coreWealth": 1.6644794167913284
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7890601417337588,
      "coreWealth": 1.610905288642106
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8100965959054702,
      "coreWealth": 1.6315320810911746
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.83732724441903,
      "coreWealth": 1.6680994354311753
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.7925395401416115,
      "coreWealth": 1.6359287570689902
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8403080095088726,
      "coreWealth": 1.7045529182188344
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.853712857532391,
      "coreWealth": 1.6589238293594566
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.8843349762048156,
      "coreWealth": 1.7007536789997622
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9303543124543576,
      "coreWealth": 1.7145313129454494
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9254740938039394,
      "coreWealth": 1.7219270660972363
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9667211954518944,
      "coreWealth": 1.758299113038237
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9700865768137634,
      "coreWealth": 1.7924940883267513
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9764869264166518,
      "coreWealth": 1.766671198314225
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.949667471844882,
      "coreWealth": 1.7279958475929709
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9404027326244633,
      "coreWealth": 1.7200299867929134
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9655951978374657,
      "coreWealth": 1.782238748313618
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.040755423905428,
      "coreWealth": 1.8585341490616814
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.059508179836714,
      "coreWealth": 1.8411676383342743
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.1115419917246836,
      "coreWealth": 1.8832924227979482
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.182881788745835,
      "coreWealth": 1.935497558768279
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1388558417007384,
      "coreWealth": 1.8722264353881033
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.1744611033731087,
      "coreWealth": 1.9107315735272437
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2340609834972884,
      "coreWealth": 1.9555212379650964
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2392916570791765,
      "coreWealth": 1.974162048327899
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2481927698043616,
      "coreWealth": 2.008219870411864
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.291230110497518,
      "coreWealth": 2.06076481197826
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3239986650457527,
      "coreWealth": 2.041894500255529
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.3935236150278687,
      "coreWealth": 2.0923812099628902
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4020161233906987,
      "coreWealth": 2.0460109406941474
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.444215900171851,
      "coreWealth": 2.082953646987475
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.4359155352720716,
      "coreWealth": 2.0792045070327623
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.418947275332269,
      "coreWealth": 2.049662088115159
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4160352898784545,
      "coreWealth": 2.0559720044892034
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.398301755920733,
      "coreWealth": 2.086846040828492
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.464546735439932,
      "coreWealth": 2.162367465849792
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5098657429803617,
      "coreWealth": 2.168236879672462
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.5615452967782457,
      "coreWealth": 2.219096768786857
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.7430720031486513,
      "coreWealth": 2.3610187016210804
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.8740369286951264,
      "coreWealth": 2.456090345015539
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 2.9167087718673668,
      "coreWealth": 2.4608923220148484
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 2.9430980515908867,
      "coreWealth": 2.5038246474044175
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.1401050303968394,
      "coreWealth": 2.6806475123282314
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3050037648051567,
      "coreWealth": 2.818601874756217
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.165409154879432,
      "coreWealth": 2.6350687061571327
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.3820991136581458,
      "coreWealth": 2.843603205309968
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.5969153016781332,
      "coreWealth": 3.0032937068687087
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.574578436425269,
      "coreWealth": 2.9331730747751465
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.4028402856077564,
      "coreWealth": 2.8143858917295637
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.4912825794320983,
      "coreWealth": 2.9506828375368594
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.461658293962134,
      "coreWealth": 2.9369948079794583
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.3657794617580206,
      "coreWealth": 2.8763424569708116
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.2296181546468397,
      "coreWealth": 2.767266320791144
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.2822257315647136,
      "cagr": 0.13205066521055175,
      "annVol": 0.10940457210013024,
      "sharpe": 1.191013607235283,
      "mdd": -0.15167450143863181,
      "calmar": 0.8706187523812633
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.834549571371248,
      "cagr": 0.11485899784133968,
      "annVol": 0.10685748943877903,
      "sharpe": 1.0732769700663543,
      "mdd": -0.13428069821080346,
      "calmar": 0.8553649137348527
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.9688017306802217,
      "cagr": 0.1291527897976934,
      "annVol": 0.10740918698488744,
      "sharpe": 1.1876261165057236,
      "mdd": -0.12686957043837122,
      "calmar": 1.0179965877667356
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7073029613779154,
      "cagr": 0.1006648635923586,
      "annVol": 0.1057222399266053,
      "sharpe": 0.9624910513501826,
      "mdd": -0.10627329004293551,
      "calmar": 0.9472263778762186
    }
  ]
} as PdsCanonicalSummary;
