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
  "markThrough": "2026-12-10",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V2_0",
  "coreSharedViewSha256": "82cb4bfe65e7a78fe1aeb72888af5a7f8a9d6921f930cf431fac9d8dc844c3e0",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-10",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.42256523594059275,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.009047646035943435,
      "adaptiveDynamicFx": 0.009047646035943657
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.0669386183080507,
      "adaptiveDynamicFx": 0.06693861830805115
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.05251378374720339,
      "adaptiveDynamicFx": 0.05251378374720361
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.04223736967957514,
      "adaptiveDynamicFx": -0.042237369679575365
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.06845560600803213,
      "adaptiveDynamicFx": 0.06845560600803191
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.06351566128245745,
      "adaptiveDynamicFx": 0.06351566128245745
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.006210019317799742,
      "adaptiveDynamicFx": 0.0067301343787071755
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.048044309760353565,
      "adaptiveDynamicFx": -0.03046935485174118
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.025990738874531072,
      "adaptiveDynamicFx": 0.02210689180602765
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.0084852470380129,
      "adaptiveDynamicFx": -0.008485247038012234
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.02769735132647333,
      "adaptiveDynamicFx": -0.027697351326473107
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.040454620256898166,
      "adaptiveDynamicFx": -0.040454620256898166
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.006701697064686,
      "coreWealth": 0.9949143133400773
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0120138938218737,
      "coreWealth": 1.012484253634918
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0240041418191577,
      "coreWealth": 1.0225492654802322
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.035865376191744,
      "coreWealth": 1.0244402309965381
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0435484703041378,
      "coreWealth": 1.0425570361186993
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0339648866692341,
      "coreWealth": 1.0533228542916622
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.0343538460536654,
      "coreWealth": 1.0662904368881707
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0913975552771025,
      "coreWealth": 1.122261695942405
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0574000785023636,
      "coreWealth": 1.0811418374749489
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0353580609005468,
      "coreWealth": 1.0742173355413653
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.05120065042558,
      "coreWealth": 1.0838475259963902
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0703815090651607,
      "coreWealth": 1.0940106568266994
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.1029891046813443,
      "coreWealth": 1.0905062849258333
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1079551620217856,
      "coreWealth": 1.1007258222183478
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.135179983138154,
      "coreWealth": 1.1264133495934696
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1295111733011034,
      "coreWealth": 1.1226409856130997
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.104610387497216,
      "coreWealth": 1.0857736615126812
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0989601284990165,
      "coreWealth": 1.0903656619692963
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0827941826798553,
      "coreWealth": 1.074941855486451
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.1019250677822061,
      "coreWealth": 1.0977992705079374
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.108235852447595,
      "coreWealth": 1.101338361142846
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1366828512357303,
      "coreWealth": 1.1202496589929505
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.170356149110704,
      "coreWealth": 1.1391850419549228
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1420230249836882,
      "coreWealth": 1.1000053013145734
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1677466801307692,
      "coreWealth": 1.1409373740329616
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.1893293752715417,
      "coreWealth": 1.147072504997749
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.237268882600642,
      "coreWealth": 1.1831835730092084
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2245839303725978,
      "coreWealth": 1.1757903140553836
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.2266209993775579,
      "coreWealth": 1.1951299572897776
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2440102379038278,
      "coreWealth": 1.2055311879876085
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.2641027154859783,
      "coreWealth": 1.2361240798307438
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.284728018777792,
      "coreWealth": 1.2400758255994426
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2841538102786723,
      "coreWealth": 1.2272975914654578
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2574815257822398,
      "coreWealth": 1.1994578311366897
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.335820219676927,
      "coreWealth": 1.2762931742575698
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3759477100009887,
      "coreWealth": 1.3015376701943322
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.3969924943656367,
      "coreWealth": 1.3328556477366555
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.471768359413165,
      "coreWealth": 1.4108285859780632
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5273583838831726,
      "coreWealth": 1.466039464908916
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.463231723629262,
      "coreWealth": 1.4187474745243724
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4160913043848222,
      "coreWealth": 1.3939063225783284
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4934060942882827,
      "coreWealth": 1.4869590158950265
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5442369498204103,
      "coreWealth": 1.5628119975578227
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5790689759336485,
      "coreWealth": 1.5646019204896788
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.6103725003634133,
      "coreWealth": 1.586900322381011
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.639805386303349,
      "coreWealth": 1.6055662024725463
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6891201792444335,
      "coreWealth": 1.668982254026604
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.7244399874413296,
      "coreWealth": 1.6977584372655945
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7581295040725,
      "coreWealth": 1.7139992520726983
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.7890661040028726,
      "coreWealth": 1.7332595104616433
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.8236858889787262,
      "coreWealth": 1.7547249066389645
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.770970888601462,
      "coreWealth": 1.685991690981337
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8382104259819023,
      "coreWealth": 1.7626153272454268
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8254201828664773,
      "coreWealth": 1.7335095995261727
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8731161180930027,
      "coreWealth": 1.7799074652731806
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.817204619268851,
      "coreWealth": 1.714364513682053
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8140451519327554,
      "coreWealth": 1.7190351677425793
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.86116408549711,
      "coreWealth": 1.751781174317002
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.8609111175059494,
      "coreWealth": 1.7112671151773726
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8492862440064806,
      "coreWealth": 1.7085145412853808
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8321207707019438,
      "coreWealth": 1.6651662976071853
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8649391687869796,
      "coreWealth": 1.6947779657077646
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.8374017220882695,
      "coreWealth": 1.664479113654119
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7890605140456173,
      "coreWealth": 1.6109056238791037
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.8100963436397566,
      "coreWealth": 1.6315318537112677
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.837327705241586,
      "coreWealth": 1.6680998538094798
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.7925393412242812,
      "coreWealth": 1.6359285755306956
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.8403077585265348,
      "coreWealth": 1.7045526857508688
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.8537125874200453,
      "coreWealth": 1.6589235876306527
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.884334749560518,
      "coreWealth": 1.7007534744362884
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9303537716811658,
      "coreWealth": 1.714530832633339
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.9254735396876732,
      "coreWealth": 1.7219265705580948
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.9667201793248839,
      "coreWealth": 1.7582982045946767
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.970085616676635,
      "coreWealth": 1.792493214740722
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9764860660530263,
      "coreWealth": 1.7666704292832738
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.949666738851483,
      "coreWealth": 1.727995197938836
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9404018426708645,
      "coreWealth": 1.7200291979119045
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.965594067095686,
      "coreWealth": 1.7822377230507327
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0407550251910047,
      "coreWealth": 1.8585337859489073
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.059507871369315,
      "coreWealth": 1.8411673625693168
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.111541712860251,
      "coreWealth": 1.883292174077692
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.1828812583799397,
      "coreWealth": 1.9354970885083271
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.1388554108327438,
      "coreWealth": 1.8722260582320454
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.174460596390819,
      "coreWealth": 1.9107311280343109
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2340608034205305,
      "coreWealth": 1.9555210803400744
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2392913262952985,
      "coreWealth": 1.9741617567084628
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.248192493435497,
      "coreWealth": 2.008219623542715
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.2912297225783904,
      "coreWealth": 2.0607644630783097
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.323998269877298,
      "coreWealth": 2.0418941530555554
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.3935232463152607,
      "coreWealth": 2.092380887640058
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.4020159888068013,
      "coreWealth": 2.04601082605707
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4442157052263025,
      "coreWealth": 2.0829534808554575
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.435915038634457,
      "coreWealth": 2.079204083121865
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.4189467502570685,
      "coreWealth": 2.0496616431998373
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4160348359614523,
      "coreWealth": 2.055971618219754
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.3983011212434615,
      "coreWealth": 2.0868454885736636
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.4645461640153234,
      "coreWealth": 2.1623669644878443
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5098650988691857,
      "coreWealth": 2.168236323234106
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.56154473423174,
      "coreWealth": 2.2190962814462294
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.7430712785969114,
      "coreWealth": 2.361018077984457
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.8740362450409336,
      "coreWealth": 2.4560897607793395
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 2.9167080401858656,
      "coreWealth": 2.460891704678842
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 2.9430973821236575,
      "coreWealth": 2.503824077858829
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.140104254429056,
      "coreWealth": 2.6806468498994143
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.3050030101898167,
      "coreWealth": 2.8186012311986577
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.1654083762563205,
      "coreWealth": 2.635068057986472
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.382098324915848,
      "coreWealth": 2.84360254215079
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.5969145365451696,
      "coreWealth": 3.003293068010474
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.5745776277887495,
      "coreWealth": 2.933172411236535
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.402839512976837,
      "coreWealth": 2.8143852527100015
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.4912818261905545,
      "coreWealth": 2.950682200929312
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.4616574374160027,
      "coreWealth": 2.936994081255077
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.3657786951999924,
      "coreWealth": 2.876341801882337
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.2296173962169186,
      "coreWealth": 2.767265670938002
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.282225250018002,
      "cagr": 0.132050647878178,
      "annVol": 0.10940459929446902,
      "sharpe": 1.1910131983118613,
      "mdd": -0.15167450426045637,
      "calmar": 0.8706186219103761
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8345491555046531,
      "cagr": 0.11485898077218049,
      "annVol": 0.10685750476942663,
      "sharpe": 1.0732766879845126,
      "mdd": -0.1342808415785316,
      "calmar": 0.8553638733713729
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.9688015759665796,
      "cagr": 0.129152773887387,
      "annVol": 0.10740917672965913,
      "sharpe": 1.1876260885343914,
      "mdd": -0.1268695273124144,
      "calmar": 1.0179968084010445
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7073028272135407,
      "cagr": 0.10066484808346088,
      "annVol": 0.10572220857739484,
      "sharpe": 0.9624911722335715,
      "mdd": -0.10627331137478269,
      "calmar": 0.9472260418089068
    }
  ]
} as PdsCanonicalSummary;
