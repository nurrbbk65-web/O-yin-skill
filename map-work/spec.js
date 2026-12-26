/* 1360-xarita: tarixiy davlatlar hududlarini Natural Earth admin-1 birliklaridan yig'ish qoidalari */
function S(a) { const s = new Set(); a.forEach(x => s.add(x)); return s; }

const SCOTLAND = S([
  'Scottish Borders', 'Dumfries and Galloway', 'South Ayrshire', 'North Ayshire', 'Inverclyde',
  'Renfrewshire', 'West Dunbartonshire', 'Argyll and Bute', 'Highland', 'Moray', 'Aberdeenshire',
  'Aberdeen', 'Angus', 'Dundee', 'Perthshire and Kinross', 'Fife', 'North Lanarkshire',
  'East Dunbartonshire', 'Glasgow', 'East Renfrewshire', 'East Ayrshire', 'South Lanarkshire',
  'Clackmannanshire', 'Stirling', 'Falkirk', 'West Lothian', 'Edinburgh', 'Midlothian',
  'East Lothian', 'Eilean Siar', 'Orkney', 'Shetland Islands'
]);
const NORTHERN_IRELAND = S([
  'Derry', 'Strabane', 'Fermanagh', 'Dungannon', 'Armagh', 'Newry and Mourne', 'Limavady',
  'Coleraine', 'Moyle', 'Larne', 'Carrickfergus', 'Newtownabbey', 'Belfast', 'North Down',
  'Ards', 'Down', 'Magherafelt', 'Omagh', 'Mid Ulster', 'Craigavon', 'Banbridge', 'Antrim',
  'Lisburn', 'Ballymoney', 'Ballymena', 'Castlereagh'
]);

const AQUITAINE = S([
  'Gironde', 'Landes', 'Pyrénées-Atlantiques', 'Gers', 'Lot-et-Garonne', 'Dordogne', 'Lot',
  'Aveyron', 'Tarn-et-Garonne'
]);

const HRE_FRANCE = S([
  'Bas-Rhin', 'Haute-Rhin', 'Moselle', 'Meurthe-et-Moselle', 'Meuse', 'Vosges', 'Doubs', 'Jura',
  'Haute-Saône', 'Territoire de Belfort', 'Savoie', 'Haute-Savoie'
]);

const AQUITANIA_SPAIN = S(['Huesca', 'Zaragoza', 'Teruel', 'Lérida', 'Gerona', 'Barcelona', 'Tarragona', 'Castellón', 'Valencia', 'Alicante', 'Baleares']);
const GRANADA = S(['Granada', 'Málaga', 'Almería']);
const CASTILE_SPAIN_SKIP = S(['Ceuta', 'Melilla', 'Santa Cruz de Tenerife', 'Las Palmas']);

const SICILY = S(['Trapani', 'Messina', 'Palermo', 'Agrigento', 'Caltanissetta', 'Ragusa', 'Siracusa', 'Catania', 'Enna']);
const SARDINIA = S(['Carbonia-Iglesias', 'Sassari', 'Nuoro', 'Olbia-Tempio', 'Oristrano', 'Medio Campidano', 'Cagliari', 'Ogliastra']);

const VENICE_ITALY = S(['Venezia', 'Padova', 'Rovigo', 'Treviso', 'Belluno']);
const VENICE_CROATIA = S(['Istarska', 'Primorsko-Goranska', 'Zadarska', 'Šibensko-Kninska', 'Splitsko-Dalmatinska']);
const HRE_ITALY = S([
  'Aoste', 'Verbano-Cusio-Ossola', 'Varese', 'Como', 'Sondrio', 'Trento', 'Vicenza',
  'Verona', 'Udine', 'Gorizia', 'Trieste', 'Pordenone', 'Turin', 'Asti', 'Cuneo', 'Biella',
  'Alessandria', 'Vercelli', 'Novara', 'Milano', 'Bergamo', 'Brescia', 'Cremona', 'Mantova',
  'Lecco', 'Monza e Brianza', 'Lodi', 'Pavia', 'Piacenza', 'Parma', 'Reggio Emilia', 'Modena',
  'Ferrara'
]);
const PAPAL_ITALY = S([
  'Roma', 'Viterbo', 'Latina', 'Frosinone', 'Rieti', 'Perugia', 'Terni', 'Ancona', 'Macerata',
  'Fermo', 'Ascoli Piceno', 'Pesaro e Urbino', 'Bologna', 'Ravenna', 'Forlì-Cesena', 'Rimini'
]);
const NAPLES_ITALY = S([
  'Napoli', 'Caserta', 'Salerno', 'Avellino', 'Benevento', 'Campobasso', 'Isernia', 'Foggia',
  'Barletta-Andria Trani', 'Bari', 'Brindisi', 'Lecce', 'Taranto', 'Potenza', 'Matera', 'Cosenza',
  'Crotene', 'Catanzaro', 'Reggio Calabria', 'Vibo Valentia', "L'Aquila", 'Teramo', 'Pescara', 'Chieti'
]);
const GENOA_ITALY = S(['Imperia', 'Savona', 'Genova', 'La Spezia']);

const AYDIN_TURKEY = S([]); /* placeholder */

const SHIRVAN_AZ = S([
  'Quba', 'Qusar', 'Xaçmaz', 'Dəvəçi', 'Siyəzən', 'Xizı', 'Sumqayıt', 'Bakı', 'Abşeron',
  'Qobustan', 'Şamaxı', 'İsmayıllı', 'Ağsu', 'Şəki', 'Qax', 'Zaqatala', 'Balakən', 'Qəbələ',
  'Oğuz', 'Salyan', 'Neftçala', 'Biləsuvar', 'Cəlilabad', 'Masallı', 'Yardımlı', 'Lerik',
  'Lankaran', 'Astara', 'Beyləqan', 'İmişli', 'Saatlı', 'Sabirabad', 'Shirvan', 'Hajigabul',
  'Ucar', 'Göyçay', 'Ağdaş', 'Kürdəmir'
]);

const JALAYIRID_IRAN = S([
  'West Azarbaijan', 'East Azarbaijan', 'Ardebil', 'Zanjan', 'Kordestan', 'Kermanshah', 'Ilam',
  'Hamadan', 'Khuzestan', 'Lorestan'
]);
const MUZAFFARID_IRAN = S([
  'Fars', 'Kerman', 'Yazd', 'Esfahan', 'Chahar Mahall and Bakhtiari', 'Kohgiluyeh and Buyer Ahmad',
  'Bushehr', 'Hormozgan', 'Markazi', 'Qom', 'Tehran'
]);
const KARTID_IRAN = S(['South Khorasan']);
const KARTID_AF = S(['Hirat', 'Badghis', 'Ghor', 'Farah', 'Nimroz']);
const CHAGATAI_AF = S(['Balkh', 'Jawzjan', 'Sari Pul', 'Samangan', 'Kunduz', 'Baghlan', 'Takhar', 'Badakhshan', 'Faryab']);
const POLAND_UA = S(['L\'viv', 'Ivano-Frankivs\'k']);
const SARBADAR_IRAN = S(['Razavi Khorasan', 'North Khorasan', 'Semnan', 'Golestan']);

const MOGHULISTAN_KZ = S(['East Kazakhstan', 'Almaty', 'Zhambyl', 'Almaty City']);
const CHAGATAI_KZ = S(['South Kazakhstan']);
const MOGHULISTAN_UZ = S(['Ferghana', 'Namangan', 'Andijon']);
const MOGHULISTAN_KG = S(['Ysyk-Köl', 'Naryn', 'Chuy', 'Talas', 'Bishkek']);
const CHAGATAI_KG = S(['Osh', 'Jalal-Abad', 'Batken']);
const KHWARAZM_UZ = S(['Khorezm', 'Karakalpakstan']);
const KHWARAZM_TM = S(['Tashauz']);

const ORDA_RU = S([
  'Astrakhan\'', 'Volgograd', 'Saratov', 'Samara', 'Ul\'yanovsk', 'Penza', 'Tatarstan',
  'Bashkortostan', 'Orenburg', 'Chelyabinsk', 'Kurgan', 'Tyumen\'', 'Sverdlovsk', 'Rostov',
  'Krasnodar', 'Stavropol\'', 'Kalmyk', 'Adygey', 'Voronezh', 'Lipetsk', 'Tambov', 'Omsk',
  'Crimea', 'Sevastopol'
]);
const ORDA_UA = S([
  'Crimea', 'Sevastopol', 'Donets\'k', 'Luhans\'k', 'Zaporizhzhya', 'Kherson', 'Mykolayiv',
  'Dnipropetrovs\'k', 'Kirovohrad', 'Odessa', 'Kiev', 'Kiev City', 'Poltava', 'Kharkiv', 'Cherkasy',
  'Sumy'
]);
const ORDA_KZ_SKIP = S(['East Kazakhstan', 'Almaty', 'Zhambyl', 'Almaty City', 'South Kazakhstan']);

const LITHUANIA_UA = S([
  'Volyn', 'Rivne', 'Ternopil\'', 'Khmel\'nyts\'kyy', 'Vinnytsya', 'Zhytomyr', 'Chernihiv'
]);
const LITHUANIA_RU = S(['Smolensk', 'Bryansk']);
const LITHUANIA_PL = S(['Podlachian']);

const HUNGARY_RO = S([
  'Arad', 'Bihor', 'Timis', 'Caras-Severin', 'Hunedoara', 'Cluj', 'Bistrita-Nasaud', 'Salaj',
  'Satu Mare', 'Maramures', 'Mures', 'Harghita', 'Covasna', 'Sibiu', 'Brasov', 'Alba'
]);
const HUNGARY_RS = S([
  'Severno-Backi', 'Zapadno-Backi', 'Severno-Banatski', 'Sremski', 'Južno-Backi',
  'Srednje-Banatski', 'Južno-Banatski'
]);

const POLAND_PL = S([
  'Greater Poland', 'Lesser Poland', 'Masovian', 'Łódź', 'Lublin', 'Kuyavian-Pomeranian',
  'Subcarpathian', 'Świętokrzyskie'
]);
const TEUTONIC_PL = S(['West Pomeranian', 'Pomeranian', 'Warmian-Masurian']);
const HRE_PL = S(['Silesian', 'Opole', 'Lower Silesian', 'Lubusz']);

const HAFSID_DZ = S([
  'Annaba', 'Skikda', 'Jijel', 'Béjaïa', 'Constantine', 'Guelma', 'Souk Ahras', 'El Tarf',
  'Tébessa', 'Mila', 'Oum el Bouaghi', 'Bordj Bou Arréridj', 'Sétif', 'Batna', 'Khenchela',
  'Biskra', 'M\'Sila', 'Bouira', 'Tizi Ouzou', 'Boumerdès'
]);
const HAFSID_LY = S([
  'Al Jifarah', "Tajura' wa an Nawahi al Arba", 'Az Zawiyah', 'Al Marqab', 'Misratah', 'Surt',
  'An Nuqat al Khams', 'Ghadamis'
]);

const BYZANTIUM_GR = S([
  'Anatoliki Makedonia kai Thraki', 'Kentriki Makedonia', 'Thessalia', 'Ipeiros', 'Dytiki Ellada',
  'Peloponnisos', 'Attiki', 'Stereá Elláda', 'Ayion Oros', 'Voreio Aigaio'
]);
const BYZANTIUM_TR = S(['Istanbul', 'Tekirdag', 'Kirklareli', 'Edirne', 'Çanakkale']);
const OTTOMAN_TR = S([
  'Bursa', 'Bilecik', 'Balikesir', 'Kocaeli', 'Yalova', 'Sakarya', 'Eskisehir', 'Ankara', 'Bolu', 'Düzce'
]);

const DELHI_IN = S([
  'Ladakh', 'Jammu and Kashmir', 'Himachal Pradesh', 'Punjab', 'Haryana', 'Delhi', 'Chandigarh',
  'Uttarakhand', 'Uttar Pradesh', 'Bihar', 'Jharkhand', 'West Bengal', 'Sikkim', 'Rajasthan',
  'Gujarat', 'Madhya Pradesh', 'Chhattisgarh'
]);

const YUAN_RU = S(['Tuva', 'Buryat', 'Chita']);
const YUAN_CN_SKIP = S(['Xinjiang']);

function assign(admin, name) {
  switch (admin) {
    /* --- Markaziy Osiyo --- */
    case 'Kazakhstan':
      if (MOGHULISTAN_KZ.has(name)) return 'moghulistan';
      if (CHAGATAI_KZ.has(name)) return 'chagatai';
      if (ORDA_KZ_SKIP.has(name)) return null;
      return 'orda';
    case 'Uzbekistan':
      if (KHWARAZM_UZ.has(name)) return 'khwarazm';
      if (MOGHULISTAN_UZ.has(name)) return 'moghulistan';
      return 'chagatai';
    case 'Turkmenistan':
      if (KHWARAZM_TM.has(name)) return 'khwarazm';
      if (name === 'Chardzhou') return 'chagatai';
      if (name === 'Mary') return 'kartids';
      return null;
    case 'Kyrgyzstan':
      return CHAGATAI_KG.has(name) ? 'chagatai' : 'moghulistan';
    case 'Tajikistan':
      return name === 'Gorno-Badakhshan' ? 'moghulistan' : 'chagatai';
    case 'China':
      if (YUAN_CN_SKIP.has(name)) return 'moghulistan';
      return 'yuan';
    case 'Mongolia':
      return 'yuan';

    /* --- Yaqin Sharq --- */
    case 'Iraq':
      return 'jalayirids';
    case 'Afghanistan':
      if (KARTID_AF.has(name)) return 'kartids';
      if (CHAGATAI_AF.has(name)) return 'chagatai';
      return null;
    case 'Iran':
      if (JALAYIRID_IRAN.has(name)) return 'jalayirids';
      if (MUZAFFARID_IRAN.has(name)) return 'muzaffarids';
      if (KARTID_IRAN.has(name)) return 'kartids';
      if (SARBADAR_IRAN.has(name)) return 'sarbadars';
      return null;
    case 'Azerbaijan':
      return SHIRVAN_AZ.has(name) ? 'shirvan' : 'jalayirids';
    case 'Armenia':
      return null;
    case 'Greece':
      if (BYZANTIUM_GR.has(name)) return 'byzantium';
      if (name === 'Kriti' || name === 'Ionioi Nisoi') return 'venice';
      if (name === 'Notio Aigaio') return 'RHODES_CLIP';
      return null;
    case 'Georgia':
      return 'georgia';
    case 'Turkey':
      if (OTTOMAN_TR.has(name)) return 'ottomans';
      if (BYZANTIUM_TR.has(name)) return 'byzantium';
      if (name === 'Trabzon' || name === 'Rize' || name === 'Gümüshane') return 'trebizond';
      if (name === 'Van' || name === 'Hakkari' || name === 'Sirnak') return 'jalayirids';
      if (name === 'Hatay') return 'mamluks';
      return null;
    case 'Cyprus':
    case 'Northern Cyprus':
    case 'Dhekelia Sovereign Base Area':
    case 'Akrotiri Sovereign Base Area':
    case 'Cyprus No Mans Area':
      return 'cyprus';
    case 'Syria':
    case 'Lebanon':
    case 'Israel':
    case 'Palestine':
    case 'Gaza Strip':
    case 'West Bank':
    case 'Jordan':
      return 'mamluks';
    case 'Egypt':
      return 'mamluks';
    case 'Saudi Arabia':
      return (name === 'Tabuk' || name === 'Al Madinah' || name === 'Makkah') ? 'mamluks' : null;

    /* --- Yevropa --- */
    case 'United Kingdom':
      if (SCOTLAND.has(name)) return 'scotland';
      if (NORTHERN_IRELAND.has(name)) return null;
      return 'england';
    case 'Ireland':
      return null;
    case 'France':
      if (AQUITAINE.has(name)) return 'england';
      if (HRE_FRANCE.has(name)) return 'hre';
      if (name === 'Corse-du-Sud' || name === 'Haute-Corse') return 'genoa';
      if (name === 'Pyrénées-Orientales') return 'aragon';
      if (name === 'Vaucluse') return 'papal';
      return 'france';
    case 'Spain':
      if (AQUITANIA_SPAIN.has(name)) return 'aragon';
      if (GRANADA.has(name)) return 'granada';
      if (name === 'Navarra') return 'navarre';
      if (CASTILE_SPAIN_SKIP.has(name)) return null;
      return 'castile';
    case 'Portugal':
      return name === 'Madeira' ? null : 'portugal';
    case 'Italy':
      if (SICILY.has(name) || SARDINIA.has(name)) return 'aragon';
      if (VENICE_ITALY.has(name)) return 'venice';
      if (HRE_ITALY.has(name)) return 'hre';
      if (PAPAL_ITALY.has(name)) return 'papal';
      if (NAPLES_ITALY.has(name)) return 'naples';
      if (GENOA_ITALY.has(name)) return 'genoa';
      if (name === 'Bozen') return 'austria';
      return null;
    case 'Austria':
      return 'austria';
    case 'Slovenia':
      return 'austria';
    case 'Germany':
      if (name === 'Schleswig-Holstein') return 'denmark';
      return 'hre';
    case 'Czech Republic':
    case 'Switzerland':
    case 'Netherlands':
    case 'Belgium':
    case 'Luxembourg':
    case 'Liechtenstein':
      return 'hre';
    case 'Poland':
      if (POLAND_PL.has(name)) return 'poland';
      if (TEUTONIC_PL.has(name)) return 'teutonic';
      if (HRE_PL.has(name)) return 'hre';
      return null;
    case 'Lithuania':
      return 'lithuania';
    case 'Belarus':
      return 'lithuania';
    case 'Ukraine':
      if (POLAND_UA.has(name)) return 'poland';
      if (LITHUANIA_UA.has(name)) return 'lithuania';
      if (ORDA_UA.has(name)) return 'orda';
      if (name === 'Transcarpathia') return 'hungary';
      return null;
    case 'Russia':
      if (ORDA_RU.has(name)) return 'orda';
      if (LITHUANIA_RU.has(name)) return 'lithuania';
      if (YUAN_RU.has(name)) return 'yuan';
      if (name === 'Kaliningrad') return 'teutonic';
      return null;
    case 'Latvia':
    case 'Estonia':
      return 'teutonic';
    case 'Hungary':
      return 'hungary';
    case 'Slovakia':
      return 'hungary';
    case 'Croatia':
      if (VENICE_CROATIA.has(name)) return 'venice';
      if (name === 'Dubrovacko-Neretvanska') return null;
      return 'hungary';
    case 'Romania':
      return HUNGARY_RO.has(name) ? 'hungary' : null;
    case 'Republic of Serbia':
      return HUNGARY_RS.has(name) ? 'hungary' : null;
    case 'Denmark':
      return 'denmark';
    case 'Sweden':
    case 'Finland':
      return 'sweden';
    case 'Vatican':
      return 'papal';
    case 'Gibraltar':
      return 'granada';
    case 'Siachen Glacier':
      return 'dehli';
    case 'Baykonur Cosmodrome':
      return 'orda';
    case 'Monaco':
      return 'genoa';
    case 'Jersey':
    case 'Guernsey':
      return 'england';
    case 'Hong Kong S.A.R.':
    case 'Macao S.A.R':
    case 'Macau S.A.R':
      return 'yuan';

    /* --- Afrika --- */
    case 'Tunisia':
      return 'hafsids';
    case 'Algeria':
      return HAFSID_DZ.has(name) ? 'hafsids' : null;
    case 'Libya':
      return HAFSID_LY.has(name) ? 'hafsids' : null;

    /* --- Janubiy va Sharqiy Osiyo --- */
    case 'Pakistan':
      return 'dehli';
    case 'India':
      if (DELHI_IN.has(name)) return 'dehli';
      if (name === 'Maharashtra' || name === 'Telangana' || name === 'Andhra Pradesh') return 'bahmani';
      if (name === 'Goa') return 'bahmani';
      if (name === 'Karnataka') return 'KARNATAKA_SPLIT';
      if (name === 'Tamil Nadu' || name === 'Kerala' || name === 'Puducherry') return 'vijayanagara';
      return null;
    case 'Nepal':
    case 'Bhutan':
    case 'Bangladesh':
    case 'Sri Lanka':
    case 'Maldives':
      return null;
    default:
      return null;
  }
}

module.exports = { assign };
