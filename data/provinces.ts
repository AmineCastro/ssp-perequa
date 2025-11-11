export type ProvinceCoordinates = {
    [key: string]: {
        latitude: number;
        longitude: number;
    }
}

// Data from user, cleaned and standardized
const baseCoordinates: ProvinceCoordinates = {
    'Ifrane': { latitude: 33.522178, longitude: -5.121303 },
    'Essaouira': { latitude: 31.511308, longitude: -9.759624 },
    'Casablanca': { latitude: 33.570830, longitude: -7.611715 },
    'Oujda-Angad': { latitude: 34.685128, longitude: -1.910741 },
    'Tiznit': { latitude: 29.696502, longitude: -9.729412 },
    'Settat': { latitude: 32.997746, longitude: -7.619237 },
    'Sidi Ifni': { latitude: 29.366415, longitude: -10.175577 },
    'Guelmim': { latitude: 28.987872, longitude: -10.056811 },
    'Assa-Zag': { latitude: 28.285528, longitude: -9.770411 },
    'Laâyoune': { latitude: 27.139372, longitude: -13.188000 },
    'Khénifra': { latitude: 32.940253, longitude: -5.659848 },
    'Driouch': { latitude: 34.981746, longitude: -3.378043 },
    'Tanger-Assilah': { latitude: 35.748062, longitude: -5.775119 },
    'Khouribga': { latitude: 32.877922, longitude: -6.919698 },
    'Zagora': { latitude: 30.345227, longitude: -5.839417 },
    'Azilal': { latitude: 31.961129, longitude: -6.572787 },
    'Ouarzazate': { latitude: 30.937136, longitude: -6.930530 },
    'Khémisset': { latitude: 33.819365, longitude: -6.076897 },
    'Taroudant': { latitude: 30.480437, longitude: -8.876006 },
    'Taza': { latitude: 34.224744, longitude: -3.991772 },
    'Taounate': { latitude: 34.540845, longitude: -4.642650 },
    'Midelt': { latitude: 32.686085, longitude: -4.744753 },
    'Sefrou': { latitude: 33.830494, longitude: -4.827419 },
    'Boujdour': { latitude: 26.118215, longitude: -14.475966 },
    'Agadir Ida-Outanane': { latitude: 30.421665, longitude: -9.546675 },
    'Jerada': { latitude: 34.307870, longitude: -2.178658 },
    'Larache': { latitude: 35.167060, longitude: -6.149298 },
    'Ouazzane': { latitude: 34.793588, longitude: -5.576859 },
    'Marrakech': { latitude: 31.606923, longitude: -8.022321 },
    'Tinghir': { latitude: 31.502997, longitude: -5.534195 },
    'Berkane': { latitude: 34.921226, longitude: -2.330515 },
    'Chtouka-Aït Baha': { latitude: 33.314665, longitude: -8.161620 },
    'Guercif': { latitude: 34.177163, longitude: -3.502028 },
    'Taourirt': { latitude: 34.384979, longitude: -2.927728 },
    'Benslimane': { latitude: 33.607898, longitude: -7.130175 },
    'Kénitra': { latitude: 34.289716, longitude: -6.570939 },
    'Al Hoceima': { latitude: 35.236107, longitude: -3.943813 },
    'Tétouan': { latitude: 35.597524, longitude: -5.369123 },
    'Chefchaouen': { latitude: 35.168455, longitude: -5.282998 },
    'Nador': { latitude: 35.159029, longitude: -2.959128 },
    'Smara': { latitude: 26.744323, longitude: -11.691481 },
    'El Jadida': { latitude: 33.226409, longitude: -8.507270 },
    'Rabat': { latitude: 33.960080, longitude: -6.849713 },
    'Boulemane': { latitude: 33.357630, longitude: -4.731671 },
    'Meknès': { latitude: 33.895106, longitude: -5.583340 },
    'Chichaoua': { latitude: 31.540080, longitude: -8.752434 },
    'Safi': { latitude: 32.313918, longitude: -9.214869 },
    'Béni Mellal': { latitude: 32.317928, longitude: -6.362025 },
    'Sidi Slimane': { latitude: 34.276058, longitude: -5.941788 },
    // From old list, might be used in nursery data
    'Aousserd': { latitude: 22.53, longitude: -14.33 },
    'El Hajeb': { latitude: 33.688, longitude: -5.371 },
    'El Kelaa des Sraghna': { latitude: 32.05, longitude: -7.4 },
    'Fès': { latitude: 34.033, longitude: -5.000 },
    'Oued Ed-Dahab': { latitude: 23.72, longitude: -15.94 },
    'Tan-Tan': { latitude: 28.44, longitude: -11.10 },
    'Tata': { latitude: 29.74, longitude: -7.97 },
    'Figuig': { latitude: 32.11, longitude: -1.22 },
    'Errachidia': { latitude: 31.93, longitude: -4.42 },
    'Nouaceur': { latitude: 33.38, longitude: -7.62 },
    'Mediouna': { latitude: 33.45, longitude: -7.51 },
};

const finalCoordinates: ProvinceCoordinates = {};

Object.entries(baseCoordinates).forEach(([key, value]) => {
    // Add the standard key
    finalCoordinates[key] = value;
    // Add an all-caps key to handle data from Excel files
    finalCoordinates[key.toUpperCase()] = value;
});

// Add specific aliases for known inconsistencies
finalCoordinates['assa-zag'] = baseCoordinates['Assa-Zag'];
finalCoordinates['khouribga'] = baseCoordinates['Khouribga'];
finalCoordinates['rabat'] = baseCoordinates['Rabat'];
finalCoordinates['taourirt'] = baseCoordinates['Taourirt'];
finalCoordinates['CHTOUKA-AIT BAHA'] = baseCoordinates['Chtouka-Aït Baha'];
finalCoordinates['AL HOCEIMA'] = baseCoordinates['Al Hoceima'];
finalCoordinates['Agadir'] = baseCoordinates['Agadir Ida-Outanane'];
finalCoordinates['Tanger'] = baseCoordinates['Tanger-Assilah'];
finalCoordinates['Oued Dahab'] = baseCoordinates['Oued Ed-Dahab'];
finalCoordinates['Essmara'] = baseCoordinates['Smara'];
finalCoordinates['Tantan'] = baseCoordinates['Tan-Tan'];
finalCoordinates['TATA'] = baseCoordinates['Tata'];
finalCoordinates['KHEMISSET'] = baseCoordinates['Khémisset'];
finalCoordinates['KENITRA'] = baseCoordinates['Kénitra'];


export const provinceCoordinates: ProvinceCoordinates = finalCoordinates;