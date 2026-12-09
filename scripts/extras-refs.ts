/**
 * The curated references behind src/core/extras-data.ts (Canvas `Extra:`), read by scripts/build-extras.ts.
 * Every entry was hand-picked as short, everyday guidance that reads well on its own in a work channel.
 *
 * ZOHR lists: namaz / iman / dhikr / dua / tawbah / tawakkul. Only these are quoted under the Zohr reminder.
 * GENERAL lists: conduct, character, kindness, honesty, patience, gratitude. Quoted under the other prayers.
 *
 * Verses are "surah:ayah". Hadith are "book:number" with the commonly cited number; Sahih Muslim also needs
 * "@file", the hadith-api's running per-file number (mapped once via `arabicnumber` in eng-muslim.min.json).
 * Sunan books (Abi Dawud, Tirmidhi, Nasa'i, Ibn Majah) are only taken where al-Albani grades them sahih or hasan;
 * the build re-checks that grade and drops anything else.
 *
 * Reviewed out on purpose (do not re-add): 23:96 (2nd half is about disbelievers), 31:19 (ends "the donkey's
 * voice"), 108:2 (Eid sacrifice), Bukhari 10 & 6024 (Urdu text isn't the saying), Bukhari 39 (translator
 * commentary), Bukhari 6136/6138 (dupes of 6018), Muslim 55 (fragment). Rulings (fiqh), war, punishment,
 * polemics and anything that needs its surrounding story to make sense were left out throughout.
 *
 * To change the list: edit here, run `npm run build:extras`, and review the diff of extras-data.ts.
 */

export const VERSES_ZOHR = [
  "2:3", "2:5", "2:21", "2:43", "2:45", "2:152", "2:153", "2:157",
  "2:163", "2:201", "2:238", "3:8", "3:16", "3:51", "3:53", "3:89", "3:102", "3:133",
  "3:190", "4:106", "4:110", "5:55", "5:74", "6:17", "6:72", "6:82", "7:55", "7:56",
  "7:153", "7:170", "7:204", "7:206", "8:3", "9:27", "9:51", "9:119", "10:57",
  "10:58", "11:90", "12:86", "13:28", "14:39", "14:40", "14:41", "15:49", "15:56", "15:86",
  "15:98", "15:99", "16:42", "16:99", "17:78", "17:80", "17:87", "18:24", "18:38", "19:3",
  "19:31", "19:55", "20:14", "20:34", "20:82", "20:122", "21:83", "21:89", "21:92", "22:77",
  "23:2", "23:9", "23:29", "23:52", "23:58", "23:59", "23:60", "23:72", "23:97", "23:98",
  "23:109", "23:116", "23:118", "24:5", "24:36", "24:52", "24:56", "25:58", "25:64", "25:71",
  "26:9", "26:51", "26:83", "26:217", "27:3", "27:26", "27:59", "27:79", "28:67",
  "29:56", "29:59", "30:5", "31:4", "32:16", "33:3", "33:21", "33:41", "33:42", "35:5",
  "35:34", "37:182", "39:66", "40:3", "40:55", "42:25", "43:14", "43:64",
  "45:36", "50:33", "50:39", "50:40", "51:56", "51:58", "52:28", "53:62", "55:27", "55:46",
  "55:78", "56:74", "59:22", "64:13", "67:29", "68:32", "70:23", "70:34", "71:10", "72:13",
  "72:20", "73:8", "73:9", "74:3", "74:7", "76:25", "76:26", "79:40", "84:6", "85:14",
  "87:1", "87:14", "87:15", "89:28", "94:7", "94:8", "96:1", "96:3", "96:19", "110:3",
  "114:1",
];

export const VERSES_GENERAL = [
  "2:44", "2:82", "2:155", "2:172", "2:195", "2:207", "2:263", "2:280", "3:17",
  "3:57", "3:76", "3:92", "3:115", "3:132", "3:139", "3:148", "3:200",
  "4:40", "4:86", "4:111", "4:149", "5:9", "5:88", "6:160", "7:10", "7:199",
  "8:20", "8:27", "8:61", "10:25", "10:44", "10:62", "10:64", "10:109", "11:11",
  "11:115", "12:57", "12:92", "13:20", "13:24", "13:29", "14:7", "14:24", "16:18",
  "16:114", "16:126", "16:128", "17:28", "17:30", "17:36", "17:37", "18:30",
  "18:88", "19:14", "19:60", "20:25", "20:26", "20:44", "20:75", "20:112",
  "21:35", "21:107", "22:32", "22:50", "23:8", "23:51", "23:61", "24:38", "24:44",
  "25:62", "25:63", "25:67", "26:89", "26:215", "27:11", "27:89", "28:24", "29:2", "29:3",
  "29:6", "29:9", "29:62", "29:69", "30:15", "30:60", "31:3", "31:8", "31:13", "31:18",
  "32:19", "33:47", "33:70", "33:71", "34:4", "34:36", "35:30", "35:38", "36:11", "37:61",
  "39:34", "39:61", "41:8", "41:33", "41:46", "42:30", "42:37", "42:43", "43:35", "43:67",
  "45:15", "45:22", "45:30", "47:7", "47:17", "47:33", "49:18", "50:16", "50:18", "50:31",
  "51:15", "51:16", "51:22", "52:17", "53:39", "54:17", "54:35", "55:9", "55:60", "57:6",
  "61:2", "61:3", "64:4", "64:17", "67:2", "67:12", "67:13", "70:5",
  "70:19", "70:32", "74:6", "76:8", "76:9", "84:25", "85:11", "89:14", "90:17", "92:5",
  "92:7", "93:5", "93:11", "94:5", "94:6", "95:6", "98:7", "99:7", "102:1", "103:3",
];

export const HADITH_ZOHR = [
  "bukhari:9", "bukhari:15", "bukhari:213", "bukhari:444", "bukhari:553", "bukhari:1117",
  "bukhari:1130", "bukhari:2736", "bukhari:3086", "bukhari:3209", "bukhari:3282", "bukhari:3371",
  "bukhari:3425", "bukhari:3652", "bukhari:3693", "bukhari:4205", "bukhari:4479", "bukhari:4699",
  "bukhari:4775", "bukhari:5827", "bukhari:6307", "bukhari:6384", "bukhari:6406", "bukhari:6616",
  "bukhari:7422", "bukhari:7505", "bukhari:7534", "muslim:148@376", "muslim:383@848", "muslim:408@912",
  "muslim:436@979", "muslim:482@1083", "muslim:489@1094", "muslim:533@7471", "muslim:626@1417", "muslim:635@1438",
  "muslim:714@1654", "muslim:926@2140", "muslim:2702@6859", "muslim:2703@6861", "muslim:2735@6936", "muslim:2744@6957",
  "muslim:2751@6970", "muslim:2752@6973", "muslim:2871@7219", "muslim:2877@7229", "abudawud:61", "abudawud:524",
  "abudawud:556", "abudawud:668", "abudawud:676", "abudawud:832", "abudawud:855", "abudawud:1250",
  "abudawud:1271", "abudawud:1375", "abudawud:1479", "abudawud:1536", "abudawud:3116", "abudawud:4017",
  "abudawud:4678", "tirmidhi:173", "tirmidhi:178", "tirmidhi:222", "tirmidhi:388", "tirmidhi:1067",
  "tirmidhi:1816", "tirmidhi:2139", "tirmidhi:2458", "tirmidhi:2610", "tirmidhi:3370", "tirmidhi:3373",
  "tirmidhi:3383", "tirmidhi:3464", "tirmidhi:3466", "tirmidhi:3537", "tirmidhi:3592", "tirmidhi:3597",
  "tirmidhi:3891", "nasai:705", "nasai:1094", "nasai:1183", "nasai:1804", "nasai:2524",
  "nasai:3178", "ibnmajah:908", "ibnmajah:999", "ibnmajah:1856", "ibnmajah:3694", "ibnmajah:3824",
  "ibnmajah:3842", "ibnmajah:3843", "ibnmajah:4247", "ibnmajah:4259",
];

export const HADITH_GENERAL = [
  "bukhari:12", "bukhari:13", "bukhari:55", "bukhari:69", "bukhari:1302", "bukhari:1426",
  "bukhari:1429", "bukhari:1445", "bukhari:1477", "bukhari:1903", "bukhari:2074", "bukhari:2076",
  "bukhari:2128", "bukhari:2260", "bukhari:2371", "bukhari:2393", "bukhari:2410", "bukhari:2457",
  "bukhari:2465", "bukhari:2528", "bukhari:2587", "bukhari:2590", "bukhari:2591", "bukhari:2620",
  "bukhari:2661", "bukhari:2769", "bukhari:2896", "bukhari:2996", "bukhari:3559", "bukhari:3880",
  "bukhari:5028", "bukhari:5352", "bukhari:5392", "bukhari:5656", "bukhari:5678", "bukhari:5997",
  "bukhari:6013", "bukhari:6022", "bukhari:6117", "bukhari:6125", "bukhari:6171", "bukhari:6179",
  "bukhari:6269", "bukhari:6288", "bukhari:6412", "bukhari:6416", "bukhari:6781", "bukhari:7235",
  "bukhari:7376", "bukhari:7439", "bukhari:7448", "bukhari:7551", "muslim:40@161", "muslim:45@170",
  "muslim:46@172", "muslim:48@4513", "muslim:91@265", "muslim:467@1048", "muslim:919@2129", "muslim:1000@2319",
  "muslim:1002@2322", "muslim:1045@2408", "muslim:1046@2411", "muslim:1103@2568", "muslim:1553@3973", "muslim:1717@4490",
  "muslim:1733@4526", "muslim:2035@5307", "muslim:2204@5741", "muslim:2553@6516", "muslim:2557@6524", "muslim:2561@6534",
  "muslim:2564@6543", "muslim:2568@6552", "muslim:2577@6575", "muslim:2590@6595", "muslim:2592@6598", "muslim:2618@6673",
  "muslim:2626@6690", "muslim:2658@6757", "muslim:2680@6816", "muslim:2732@6927", "muslim:2992@7488", "abudawud:380",
  "abudawud:531", "abudawud:1528", "abudawud:1692", "abudawud:2550", "abudawud:2625", "abudawud:3256",
  "abudawud:3458", "abudawud:3460", "abudawud:3594", "abudawud:3957", "abudawud:4063", "abudawud:4682",
  "abudawud:4782", "abudawud:4811", "abudawud:4833", "abudawud:4845", "abudawud:4862", "abudawud:4872",
  "abudawud:4876", "abudawud:4918", "abudawud:4941", "abudawud:5004", "abudawud:5129", "abudawud:5143",
  "abudawud:5197", "tirmidhi:1078", "tirmidhi:1358", "tirmidhi:1705", "tirmidhi:1799", "tirmidhi:1889",
  "tirmidhi:1902", "tirmidhi:1949", "tirmidhi:1970", "tirmidhi:1983", "tirmidhi:2019", "tirmidhi:2027",
  "tirmidhi:2254", "tirmidhi:2260", "tirmidhi:2317", "tirmidhi:2336", "tirmidhi:2501", "tirmidhi:2776",
  "tirmidhi:2819", "tirmidhi:2853", "tirmidhi:2972", "tirmidhi:3444", "nasai:1935", "nasai:2544",
  "nasai:2551", "nasai:2560", "nasai:3058", "ibnmajah:240", "ibnmajah:1977", "ibnmajah:2043",
  "ibnmajah:2279", "ibnmajah:2320", "ibnmajah:2341", "ibnmajah:2410", "ibnmajah:2412", "ibnmajah:2414",
  "ibnmajah:2417", "ibnmajah:2421", "ibnmajah:3029", "ibnmajah:3362", "ibnmajah:3689", "ibnmajah:3712",
  "ibnmajah:3745", "ibnmajah:3933", "ibnmajah:3934", "ibnmajah:4102", "ibnmajah:4179", "ibnmajah:4181",
  "ibnmajah:4188", "ibnmajah:4189", "ibnmajah:4229", "ibnmajah:4240",
];
