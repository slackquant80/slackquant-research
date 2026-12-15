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
  "markThrough": "2026-12-14",
  "completedThrough": "2026-11-30",
  "coreProviders": [
    "ADAA"
  ],
  "coreVersionId": "ADAA_INTEGRATED_USD_V3_0",
  "coreSharedViewSha256": "b05b0fa0c964e70e589efe2a1bcf2f07782ff33e6147b663c55bc666e73eadc4",
  "adaptiveState": "NORMAL",
  "adaptiveRiskBudget": 1.0,
  "previewAvailable": true,
  "previewSignal": "2026-12",
  "previewHolding": "2027-01",
  "previewThrough": "2026-12-14",
  "adaptivePreviewAvailable": true,
  "adaptivePreviewState": "NORMAL",
  "adaptivePreviewRiskBudget": 1.0,
  "officialFxHedge": 0.5,
  "officialFxZscore": -0.23990221720328864,
  "previewFxAvailable": true,
  "previewFxHedge": 0.5,
  "previewFxZscore": -0.35268007255558115,
  "recentMonthlyReturns": [
    {
      "holdingMonth": "2025-12",
      "coreDynamicFx": 0.00653683961201601,
      "adaptiveDynamicFx": 0.00653683961201601
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFx": 0.06719242795897107,
      "adaptiveDynamicFx": 0.06719242795897107
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFx": 0.04919380311704202,
      "adaptiveDynamicFx": 0.04919380311704202
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFx": -0.03345674077475913,
      "adaptiveDynamicFx": -0.006931558217346034
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFx": 0.059726413506351106,
      "adaptiveDynamicFx": 0.05551309498127699
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFx": 0.053493205477385786,
      "adaptiveDynamicFx": 0.053493205477385786
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFx": -0.014434180390719753,
      "adaptiveDynamicFx": -0.0026269689677126395
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFx": -0.03593222244879146,
      "adaptiveDynamicFx": -0.025652370996261276
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFx": 0.02395919403456004,
      "adaptiveDynamicFx": 0.021279810901529972
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFx": -0.007488323833860555,
      "adaptiveDynamicFx": -0.007488323833860555
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFx": -0.024270956269597077,
      "adaptiveDynamicFx": -0.024270956269597077
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFx": -0.04307244294330448,
      "adaptiveDynamicFx": -0.04307244294330437
    }
  ],
  "cumulativePath": [
    {
      "holdingMonth": "2017-06",
      "coreDynamicFxWealth": 1.0066886182512855,
      "coreWealth": 0.9949013876653803
    },
    {
      "holdingMonth": "2017-07",
      "coreDynamicFxWealth": 1.0101605853443494,
      "coreWealth": 1.0106300837840139
    },
    {
      "holdingMonth": "2017-08",
      "coreDynamicFxWealth": 1.0226181969724726,
      "coreWealth": 1.0211652897450816
    },
    {
      "holdingMonth": "2017-09",
      "coreDynamicFxWealth": 1.0316269324801328,
      "coreWealth": 1.0202485354781994
    },
    {
      "holdingMonth": "2017-10",
      "coreDynamicFxWealth": 1.0406500788250312,
      "coreWealth": 1.039661398286865
    },
    {
      "holdingMonth": "2017-11",
      "coreDynamicFxWealth": 1.0332580571227685,
      "coreWealth": 1.0526027914297829
    },
    {
      "holdingMonth": "2017-12",
      "coreDynamicFxWealth": 1.034172810150862,
      "coreWealth": 1.0661038113415795
    },
    {
      "holdingMonth": "2018-01",
      "coreDynamicFxWealth": 1.0852902108689717,
      "coreWealth": 1.115981639092335
    },
    {
      "holdingMonth": "2018-02",
      "coreDynamicFxWealth": 1.0524898034405377,
      "coreWealth": 1.0761213122160858
    },
    {
      "holdingMonth": "2018-03",
      "coreDynamicFxWealth": 1.0318097945823126,
      "coreWealth": 1.0705358949517747
    },
    {
      "holdingMonth": "2018-04",
      "coreDynamicFxWealth": 1.0474758145657126,
      "coreWealth": 1.0800070088412497
    },
    {
      "holdingMonth": "2018-05",
      "coreDynamicFxWealth": 1.0674430465439253,
      "coreWealth": 1.0910073264387172
    },
    {
      "holdingMonth": "2018-06",
      "coreDynamicFxWealth": 1.0996195865826475,
      "coreWealth": 1.0871749005556735
    },
    {
      "holdingMonth": "2018-07",
      "coreDynamicFxWealth": 1.1028350485578193,
      "coreWealth": 1.0956391171822135
    },
    {
      "holdingMonth": "2018-08",
      "coreDynamicFxWealth": 1.128593631956882,
      "coreWealth": 1.1198778627051458
    },
    {
      "holdingMonth": "2018-09",
      "coreDynamicFxWealth": 1.1262063123964734,
      "coreWealth": 1.1193562263376013
    },
    {
      "holdingMonth": "2018-10",
      "coreDynamicFxWealth": 1.0992262546405707,
      "coreWealth": 1.080481343323397
    },
    {
      "holdingMonth": "2018-11",
      "coreDynamicFxWealth": 1.0943900307003396,
      "coreWealth": 1.0858313048235835
    },
    {
      "holdingMonth": "2018-12",
      "coreDynamicFxWealth": 1.0694851484189452,
      "coreWealth": 1.0617293371593366
    },
    {
      "holdingMonth": "2019-01",
      "coreDynamicFxWealth": 1.0907354238675435,
      "coreWealth": 1.0866515225476543
    },
    {
      "holdingMonth": "2019-02",
      "coreDynamicFxWealth": 1.0973451842656314,
      "coreWealth": 1.0905154748224137
    },
    {
      "holdingMonth": "2019-03",
      "coreDynamicFxWealth": 1.1234237878545494,
      "coreWealth": 1.1071822838538081
    },
    {
      "holdingMonth": "2019-04",
      "coreDynamicFxWealth": 1.1539747260259507,
      "coreWealth": 1.1232399194738214
    },
    {
      "holdingMonth": "2019-05",
      "coreDynamicFxWealth": 1.1341612183567031,
      "coreWealth": 1.0924327491169397
    },
    {
      "holdingMonth": "2019-06",
      "coreDynamicFxWealth": 1.1586699844629067,
      "coreWealth": 1.132069062526374
    },
    {
      "holdingMonth": "2019-07",
      "coreDynamicFxWealth": 1.180853215920468,
      "coreWealth": 1.1388975035711082
    },
    {
      "holdingMonth": "2019-08",
      "coreDynamicFxWealth": 1.233116715622195,
      "coreWealth": 1.1792129116352972
    },
    {
      "holdingMonth": "2019-09",
      "coreDynamicFxWealth": 1.2187994665653277,
      "coreWealth": 1.1702363325373364
    },
    {
      "holdingMonth": "2019-10",
      "coreDynamicFxWealth": 1.219118887508205,
      "coreWealth": 1.1878204471456117
    },
    {
      "holdingMonth": "2019-11",
      "coreDynamicFxWealth": 1.2341893224191063,
      "coreWealth": 1.1960140477337105
    },
    {
      "holdingMonth": "2019-12",
      "coreDynamicFxWealth": 1.250856004443983,
      "coreWealth": 1.2231705608666872
    },
    {
      "holdingMonth": "2020-01",
      "coreDynamicFxWealth": 1.2736877071935226,
      "coreWealth": 1.2294192326843478
    },
    {
      "holdingMonth": "2020-02",
      "coreDynamicFxWealth": 1.2764693870811927,
      "coreWealth": 1.2199533979532997
    },
    {
      "holdingMonth": "2020-03",
      "coreDynamicFxWealth": 1.2555865141562927,
      "coreWealth": 1.1976502606171806
    },
    {
      "holdingMonth": "2020-04",
      "coreDynamicFxWealth": 1.3346759733279063,
      "coreWealth": 1.2751999180069116
    },
    {
      "holdingMonth": "2020-05",
      "coreDynamicFxWealth": 1.3712198704230951,
      "coreWealth": 1.297065508015108
    },
    {
      "holdingMonth": "2020-06",
      "coreDynamicFxWealth": 1.390345405009801,
      "coreWealth": 1.3265137306364128
    },
    {
      "holdingMonth": "2020-07",
      "coreDynamicFxWealth": 1.464352961587843,
      "coreWealth": 1.4037202287685582
    },
    {
      "holdingMonth": "2020-08",
      "coreDynamicFxWealth": 1.5123545042024689,
      "coreWealth": 1.4516379465941878
    },
    {
      "holdingMonth": "2020-09",
      "coreDynamicFxWealth": 1.4495527165998496,
      "coreWealth": 1.4054843280496396
    },
    {
      "holdingMonth": "2020-10",
      "coreDynamicFxWealth": 1.4017307913241244,
      "coreWealth": 1.3797707863393982
    },
    {
      "holdingMonth": "2020-11",
      "coreDynamicFxWealth": 1.4721338914157223,
      "coreWealth": 1.4657786457530633
    },
    {
      "holdingMonth": "2020-12",
      "coreDynamicFxWealth": 1.5212865896494798,
      "coreWealth": 1.539585576102512
    },
    {
      "holdingMonth": "2021-01",
      "coreDynamicFxWealth": 1.5512643695557242,
      "coreWealth": 1.5370520533208765
    },
    {
      "holdingMonth": "2021-02",
      "coreDynamicFxWealth": 1.5825101423755352,
      "coreWealth": 1.5594440755416827
    },
    {
      "holdingMonth": "2021-03",
      "coreDynamicFxWealth": 1.6118008723733128,
      "coreWealth": 1.5781464236022722
    },
    {
      "holdingMonth": "2021-04",
      "coreDynamicFxWealth": 1.6663856110533797,
      "coreWealth": 1.6465187305129678
    },
    {
      "holdingMonth": "2021-05",
      "coreDynamicFxWealth": 1.702472142564142,
      "coreWealth": 1.6761304918106104
    },
    {
      "holdingMonth": "2021-06",
      "coreDynamicFxWealth": 1.7333622804933946,
      "coreWealth": 1.6898537027305363
    },
    {
      "holdingMonth": "2021-07",
      "coreDynamicFxWealth": 1.766717928732565,
      "coreWealth": 1.7116084450023805
    },
    {
      "holdingMonth": "2021-08",
      "coreDynamicFxWealth": 1.7975013136997133,
      "coreWealth": 1.729530476671879
    },
    {
      "holdingMonth": "2021-09",
      "coreDynamicFxWealth": 1.758316344880737,
      "coreWealth": 1.6739443695354488
    },
    {
      "holdingMonth": "2021-10",
      "coreDynamicFxWealth": 1.8213984520425612,
      "coreWealth": 1.746494733798733
    },
    {
      "holdingMonth": "2021-11",
      "coreDynamicFxWealth": 1.8102104846493627,
      "coreWealth": 1.7190657152562758
    },
    {
      "holdingMonth": "2021-12",
      "coreDynamicFxWealth": 1.8572844122627916,
      "coreWealth": 1.7648635653659583
    },
    {
      "holdingMonth": "2022-01",
      "coreDynamicFxWealth": 1.818912073455035,
      "coreWealth": 1.715975338811208
    },
    {
      "holdingMonth": "2022-02",
      "coreDynamicFxWealth": 1.8182456212093818,
      "coreWealth": 1.723015638901112
    },
    {
      "holdingMonth": "2022-03",
      "coreDynamicFxWealth": 1.8712242262581624,
      "coreWealth": 1.7612500681848346
    },
    {
      "holdingMonth": "2022-04",
      "coreDynamicFxWealth": 1.87660403704115,
      "coreWealth": 1.725698098414073
    },
    {
      "holdingMonth": "2022-05",
      "coreDynamicFxWealth": 1.8659723856162236,
      "coreWealth": 1.7239304973985001
    },
    {
      "holdingMonth": "2022-06",
      "coreDynamicFxWealth": 1.8382111272966146,
      "coreWealth": 1.6707016622534674
    },
    {
      "holdingMonth": "2022-07",
      "coreDynamicFxWealth": 1.8768154848173382,
      "coreWealth": 1.705570660214327
    },
    {
      "holdingMonth": "2022-08",
      "coreDynamicFxWealth": 1.847891445744307,
      "coreWealth": 1.6739816223998059
    },
    {
      "holdingMonth": "2022-09",
      "coreDynamicFxWealth": 1.7905770276838486,
      "coreWealth": 1.6122711228822633
    },
    {
      "holdingMonth": "2022-10",
      "coreDynamicFxWealth": 1.823445294661729,
      "coreWealth": 1.64356394188299
    },
    {
      "holdingMonth": "2022-11",
      "coreDynamicFxWealth": 1.8491690464943722,
      "coreWealth": 1.678850543278939
    },
    {
      "holdingMonth": "2022-12",
      "coreDynamicFxWealth": 1.801916304974392,
      "coreWealth": 1.6444862917256722
    },
    {
      "holdingMonth": "2023-01",
      "coreDynamicFxWealth": 1.855772621529431,
      "coreWealth": 1.718876743041953
    },
    {
      "holdingMonth": "2023-02",
      "coreDynamicFxWealth": 1.862532624899343,
      "coreWealth": 1.6668168113793036
    },
    {
      "holdingMonth": "2023-03",
      "coreDynamicFxWealth": 1.896998384291212,
      "coreWealth": 1.7121833548077274
    },
    {
      "holdingMonth": "2023-04",
      "coreDynamicFxWealth": 1.9430135122103915,
      "coreWealth": 1.7257751526066634
    },
    {
      "holdingMonth": "2023-05",
      "coreDynamicFxWealth": 1.937288881524087,
      "coreWealth": 1.7324928809378524
    },
    {
      "holdingMonth": "2023-06",
      "coreDynamicFxWealth": 1.977994934743478,
      "coreWealth": 1.7683781246657502
    },
    {
      "holdingMonth": "2023-07",
      "coreDynamicFxWealth": 1.986590167684753,
      "coreWealth": 1.807509971090787
    },
    {
      "holdingMonth": "2023-08",
      "coreDynamicFxWealth": 1.9922075238175423,
      "coreWealth": 1.7807229617118325
    },
    {
      "holdingMonth": "2023-09",
      "coreDynamicFxWealth": 1.9577663195811494,
      "coreWealth": 1.7351738794679852
    },
    {
      "holdingMonth": "2023-10",
      "coreDynamicFxWealth": 1.9438250467105307,
      "coreWealth": 1.7230636265385766
    },
    {
      "holdingMonth": "2023-11",
      "coreDynamicFxWealth": 1.9746248426464825,
      "coreWealth": 1.7904260815345514
    },
    {
      "holdingMonth": "2023-12",
      "coreDynamicFxWealth": 2.0471753752913022,
      "coreWealth": 1.8643808559949158
    },
    {
      "holdingMonth": "2024-01",
      "coreDynamicFxWealth": 2.067177478266593,
      "coreWealth": 1.8480238694559001
    },
    {
      "holdingMonth": "2024-02",
      "coreDynamicFxWealth": 2.126942276067275,
      "coreWealth": 1.8970279956281466
    },
    {
      "holdingMonth": "2024-03",
      "coreDynamicFxWealth": 2.2039332644376866,
      "coreWealth": 1.9541632877235258
    },
    {
      "holdingMonth": "2024-04",
      "coreDynamicFxWealth": 2.172837670646558,
      "coreWealth": 1.9019720953034698
    },
    {
      "holdingMonth": "2024-05",
      "coreDynamicFxWealth": 2.2086160292587866,
      "coreWealth": 1.9407440189924845
    },
    {
      "holdingMonth": "2024-06",
      "coreDynamicFxWealth": 2.2651042694631234,
      "coreWealth": 1.982694088415852
    },
    {
      "holdingMonth": "2024-07",
      "coreDynamicFxWealth": 2.2742159322549065,
      "coreWealth": 2.0049513286788296
    },
    {
      "holdingMonth": "2024-08",
      "coreDynamicFxWealth": 2.2796373094935047,
      "coreWealth": 2.0363080087013645
    },
    {
      "holdingMonth": "2024-09",
      "coreDynamicFxWealth": 2.326151193933685,
      "coreWealth": 2.0921733290066147
    },
    {
      "holdingMonth": "2024-10",
      "coreDynamicFxWealth": 2.3630059413485616,
      "coreWealth": 2.076166784551835
    },
    {
      "holdingMonth": "2024-11",
      "coreDynamicFxWealth": 2.426977453256992,
      "coreWealth": 2.1216260363236175
    },
    {
      "holdingMonth": "2024-12",
      "coreDynamicFxWealth": 2.43992981112129,
      "coreWealth": 2.078305403309736
    },
    {
      "holdingMonth": "2025-01",
      "coreDynamicFxWealth": 2.4922087177855903,
      "coreWealth": 2.1238529859005184
    },
    {
      "holdingMonth": "2025-02",
      "coreDynamicFxWealth": 2.485543084084529,
      "coreWealth": 2.1215646881103725
    },
    {
      "holdingMonth": "2025-03",
      "coreDynamicFxWealth": 2.48567791709759,
      "coreWealth": 2.1062053902105813
    },
    {
      "holdingMonth": "2025-04",
      "coreDynamicFxWealth": 2.4786468814972813,
      "coreWealth": 2.109252550540886
    },
    {
      "holdingMonth": "2025-05",
      "coreDynamicFxWealth": 2.468128869227362,
      "coreWealth": 2.1476050485666662
    },
    {
      "holdingMonth": "2025-06",
      "coreDynamicFxWealth": 2.535439235435516,
      "coreWealth": 2.224567802065324
    },
    {
      "holdingMonth": "2025-07",
      "coreDynamicFxWealth": 2.5867959284943267,
      "coreWealth": 2.234695759338831
    },
    {
      "holdingMonth": "2025-08",
      "coreDynamicFxWealth": 2.6394585620395765,
      "coreWealth": 2.2865939453562363
    },
    {
      "holdingMonth": "2025-09",
      "coreDynamicFxWealth": 2.830648477127051,
      "coreWealth": 2.4363975807200418
    },
    {
      "holdingMonth": "2025-10",
      "coreDynamicFxWealth": 2.959609385636237,
      "coreWealth": 2.5292187321959405
    },
    {
      "holdingMonth": "2025-11",
      "coreDynamicFxWealth": 3.0141792965269345,
      "coreWealth": 2.5431303802231717
    },
    {
      "holdingMonth": "2025-12",
      "coreDynamicFxWealth": 3.03388250315019,
      "coreWealth": 2.5810590254070354
    },
    {
      "holdingMonth": "2026-01",
      "coreDynamicFxWealth": 3.2377364346790922,
      "coreWealth": 2.763993571928449
    },
    {
      "holdingMonth": "2026-02",
      "coreDynamicFxWealth": 3.397013003391569,
      "coreWealth": 2.897069988812938
    },
    {
      "holdingMonth": "2026-03",
      "coreDynamicFxWealth": 3.2833600199286113,
      "coreWealth": 2.7332577926694444
    },
    {
      "holdingMonth": "2026-04",
      "coreDynamicFxWealth": 3.4794633381690887,
      "coreWealth": 2.9254651530523694
    },
    {
      "holdingMonth": "2026-05",
      "coreDynamicFxWealth": 3.6655909854687985,
      "coreWealth": 3.0606354098682917
    },
    {
      "holdingMonth": "2026-06",
      "coreDynamicFxWealth": 3.612681183945946,
      "coreWealth": 2.9644388464151827
    },
    {
      "holdingMonth": "2026-07",
      "coreDynamicFxWealth": 3.482869520007837,
      "coreWealth": 2.8805756418551245
    },
    {
      "holdingMonth": "2026-08",
      "coreDynamicFxWealth": 3.5663162666347596,
      "coreWealth": 3.0140981034252134
    },
    {
      "holdingMonth": "2026-09",
      "coreDynamicFxWealth": 3.539610535536234,
      "coreWealth": 3.003132280061231
    },
    {
      "holdingMonth": "2026-10",
      "coreDynamicFxWealth": 3.453700803016829,
      "coreWealth": 2.951478659330459
    },
    {
      "holdingMonth": "2026-11",
      "coreDynamicFxWealth": 3.3049414722356416,
      "coreWealth": 2.8318063592578917
    }
  ],
  "performance": [
    {
      "label": "PDS Core + Dynamic FX",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 2.3464395262242834,
      "cagr": 0.13434191799244655,
      "annVol": 0.10537016850649246,
      "sharpe": 1.2517214853513035,
      "mdd": -0.14543359031808156,
      "calmar": 0.9237337653469454
    },
    {
      "label": "PDS Core",
      "supportStart": "2017-05-01",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.8900049845617506,
      "cagr": 0.11711545495825626,
      "annVol": 0.10244968834472909,
      "sharpe": 1.1347131586333832,
      "mdd": -0.12440421533121282,
      "calmar": 0.9414106639911596
    },
    {
      "label": "PDS Adaptive + Dynamic FX",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 1.0704105233007577,
      "cagr": 0.1393873448089613,
      "annVol": 0.10277770369667699,
      "sharpe": 1.3244432950952243,
      "mdd": -0.12730447953776092,
      "calmar": 1.0949131194367467
    },
    {
      "label": "PDS Adaptive",
      "supportStart": "2021-05-03",
      "supportEnd": "2026-11-30",
      "cumulativeReturn": 0.7954159439295603,
      "cagr": 0.11064120620709361,
      "annVol": 0.10107651115876655,
      "sharpe": 1.0914831490131005,
      "mdd": -0.10510086375914074,
      "calmar": 1.052714528214056
    }
  ]
} as PdsCanonicalSummary;
