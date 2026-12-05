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
  "markThrough": "2026-12-04",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V2_0",
  "coreSharedViewSha256": "bdc6aff64851d613ca701c69b33fe78bfb02d13b8c5c03025ab8e20d7683f562",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-04",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.42336832468385516,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.009047642231815756,
      "adaptiveDynamicFx": 0.009047642231815534
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06693862626516767,
      "adaptiveDynamicFx": 0.06693862626516767
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.05251379906143527,
      "adaptiveDynamicFx": 0.052513799061434385
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.04223736799109301,
      "adaptiveDynamicFx": -0.042237367991092345
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.06845562511410419,
      "adaptiveDynamicFx": 0.06845562511410463
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.06351563349121614,
      "adaptiveDynamicFx": 0.06351563349121592
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.006210010054265247,
      "adaptiveDynamicFx": 0.006730116673793418
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.04804431359780714,
      "adaptiveDynamicFx": -0.03046935841627263
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.02599073585273315,
      "adaptiveDynamicFx": 0.022106831958572215
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.008485225535516228,
      "adaptiveDynamicFx": -0.008485225535516228
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.027697370468756866,
      "adaptiveDynamicFx": -0.027697370468756977
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04045461345826351,
      "adaptiveDynamicFx": -0.04045461345826307
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.006701841871029,
      "coreWealth": 0.9949144564508946
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0120138621615622,
      "coreWealth": 1.0124842219598906
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0240041622236242,
      "coreWealth": 1.0225492858557088
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.035865337299287,
      "coreWealth": 1.0244401925330489
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0435482807835346,
      "coreWealth": 1.0425568467781536
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0339650377339722,
      "coreWealth": 1.0533230081846467
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0343539881758912,
      "coreWealth": 1.0662905833985488
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0913977432401223,
      "coreWealth": 1.122261889220923
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0574002635866584,
      "coreWealth": 1.081142026714937
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.035358471412586,
      "coreWealth": 1.0742177614608321
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0512010588096696,
      "coreWealth": 1.083847947063567
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0703820472179923,
      "coreWealth": 1.0940112068594998
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.1029895258859612,
      "coreWealth": 1.090506701363572
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1079555603420979,
      "coreWealth": 1.1007262179396495
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.1351804077212542,
      "coreWealth": 1.1264137708976547
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.129511750921355,
      "coreWealth": 1.1226415597200134
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.1046108496746327,
      "coreWealth": 1.0857741158086722
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0989604414263325,
      "coreWealth": 1.0903659724493548
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.082794984592406,
      "coreWealth": 1.0749426515836071
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.1019246903062776,
      "coreWealth": 1.0977988944453467
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.1082356820953294,
      "coreWealth": 1.1013381918508305
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.136682534288653,
      "coreWealth": 1.1202493466280279
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1703560743199959,
      "coreWealth": 1.1391849691561828
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.142022766838829,
      "coreWealth": 1.100005052667475
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.167746410590367,
      "coreWealth": 1.1409371106807116
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1893291221177438,
      "coreWealth": 1.1470722608385087
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.2372687234659026,
      "coreWealth": 1.1831834208308027
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2245836344447045,
      "coreWealth": 1.1757900299187576
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.22662075081438,
      "coreWealth": 1.1951297151079663
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2440100037063315,
      "coreWealth": 1.2055309610341858
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2641026341940862,
      "coreWealth": 1.2361240003381053
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2847277139714794,
      "coreWealth": 1.240075531387026
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2841534880520107,
      "coreWealth": 1.2272972835054625
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2574813152027795,
      "coreWealth": 1.1994576302739535
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3358203184846644,
      "coreWealth": 1.276293268662222
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3759477584692068,
      "coreWealth": 1.3015377160414336
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3969922482299473,
      "coreWealth": 1.33285541290122
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.4717682092450532,
      "coreWealth": 1.410828442027788
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5273579602825103,
      "coreWealth": 1.4660390583145693
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4632315818528434,
      "coreWealth": 1.4187473370581534
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4160911293506455,
      "coreWealth": 1.3939061502863006
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4934058240303607,
      "coreWealth": 1.486958746803819
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.544236854715624,
      "coreWealth": 1.5628119013090582
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5790687852088106,
      "coreWealth": 1.564601731512218
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.610372419140213,
      "coreWealth": 1.5869002423416911
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6398050356219427,
      "coreWealth": 1.6055658591133801
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6891197932573203,
      "coreWealth": 1.6689818726412824
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7244396710448475,
      "coreWealth": 1.6977581257645853
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7581292760630276,
      "coreWealth": 1.7139990297864194
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.789065731644408,
      "coreWealth": 1.7332591497182093
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.8236857420526216,
      "coreWealth": 1.754724765268733
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.7709704907886876,
      "coreWealth": 1.6859913122574195
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.838210108933012,
      "coreWealth": 1.762615023234944
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8254200513495826,
      "coreWealth": 1.7335094746312023
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8731157547767976,
      "coreWealth": 1.779907120036053
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.8172044252570345,
      "coreWealth": 1.7143643306498444
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8140454829311323,
      "coreWealth": 1.719035481405029
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8611643523903163,
      "coreWealth": 1.7517814255245623
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8609114280602717,
      "coreWealth": 1.711267400758661
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8492865718909428,
      "coreWealth": 1.7085148442105613
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8321211674860933,
      "coreWealth": 1.6651666582338425
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8649406239257906,
      "coreWealth": 1.6947792880764667
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8374021970242587,
      "coreWealth": 1.6644795438926563
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7890608790831013,
      "coreWealth": 1.6109059525661016
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8100970871210527,
      "coreWealth": 1.6315325238487526
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.837327714731052,
      "coreWealth": 1.66809986242491
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.7925394892229671,
      "coreWealth": 1.6359287105990128
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8403082841534433,
      "coreWealth": 1.7045531726035412
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8537128159002643,
      "coreWealth": 1.6589237921020579
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.884335643919862,
      "coreWealth": 1.7007542816626857
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9303545974229759,
      "coreWealth": 1.7145315660531926
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9254744399667811,
      "coreWealth": 1.721927375666278
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9667215180079791,
      "coreWealth": 1.7582994014116387
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.9700867653584022,
      "coreWealth": 1.7924942598751297
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9764871882199073,
      "coreWealth": 1.7666714323255253
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9496680880480435,
      "coreWealth": 1.7279963937355942
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.940403112659888,
      "coreWealth": 1.7200303236674797
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9655951370873979,
      "coreWealth": 1.7822386932304939
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0407560055595444,
      "coreWealth": 1.8585346787792667
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.0595087300916646,
      "coreWealth": 1.8411681302534677
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.1115426051214152,
      "coreWealth": 1.8832929698888496
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.1828821884922034,
      "coreWealth": 1.9354979132117125
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1388563211837353,
      "coreWealth": 1.8722268550988297
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.1744619917971817,
      "coreWealth": 1.910732354198797
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.234062202103069,
      "coreWealth": 1.9555223046367332
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2392926699892923,
      "coreWealth": 1.9741629413105983
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.248193834055899,
      "coreWealth": 2.0082208210648114
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.2912311128772753,
      "coreWealth": 2.060765713532813
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3239995956276487,
      "coreWealth": 2.0418953178765067
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.393524611274688,
      "coreWealth": 2.092382080866404
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4020174200792983,
      "coreWealth": 2.046012045199247
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4442170300531023,
      "coreWealth": 2.0829546098689753
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.4359166917213924,
      "coreWealth": 2.079205494133754
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.41894834531159,
      "coreWealth": 2.04966299474759
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.416036238889905,
      "coreWealth": 2.0559728120688696
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.398302778140586,
      "coreWealth": 2.0868469302976553
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.4645477135776166,
      "coreWealth": 2.162368324057542
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.509866525683871,
      "coreWealth": 2.1682375558387563
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.561546328020186,
      "coreWealth": 2.2190976621638603
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.743073001118566,
      "coreWealth": 2.3610195605943916
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.874038020618202,
      "coreWealth": 2.456091278149594
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 2.9167098627791725,
      "coreWealth": 2.4608932424415024
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 2.943099210111607,
      "coreWealth": 2.5038256330096127
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.140106228198578,
      "coreWealth": 2.6806485348686286
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3050051356977597,
      "coreWealth": 2.8186030438926895
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.165410417568841,
      "coreWealth": 2.6350697572924435
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.3821005664462134,
      "coreWealth": 2.8436044267859373
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.5969168264550455,
      "coreWealth": 3.0032949800020776
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.5745799367984037,
      "coreWealth": 2.933174305928452
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.4028416973344315,
      "coreWealth": 2.8143870593258313
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.491284057038517,
      "coreWealth": 2.9506840863466532
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.461659724405993,
      "coreWealth": 2.936996021619225
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.3657808525823456,
      "coreWealth": 2.876343645547508
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.229619489205902,
      "coreWealth": 2.76726746429485
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.2822271635814264,
      "cagr": 0.1320507167533036,
      "annVol": 0.10940455861341068,
      "sharpe": 1.1910141580122555,
      "mdd": -0.1516745003497978,
      "calmar": 0.8706190984559894
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8345508080693458,
      "cagr": 0.11485904860134699,
      "annVol": 0.10685748295563112,
      "sharpe": 1.0732774560724139,
      "mdd": -0.13428071418483245,
      "calmar": 0.8553651899948026
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.9688029697455767,
      "cagr": 0.1291529172195789,
      "annVol": 0.10740917927406961,
      "sharpe": 1.1876272480562595,
      "mdd": -0.12686955004997613,
      "calmar": 1.0179977557160351
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.707304035869017,
      "cagr": 0.10066498779945676,
      "annVol": 0.10572224606622765,
      "sharpe": 0.9624920723611329,
      "mdd": -0.1062733133252729,
      "calmar": 0.9472273391095785
    }
  ]
} as PdsCanonicalSummary;
