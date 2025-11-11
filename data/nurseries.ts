import { Nursery } from '../types';

const refNurseries: Omit<Nursery, 'id' | 'species' | 'initialStock' | 'currentStock' | 'contractRef'>[] = [
  { dranef: 'Grand Casablanca-Settat', province: 'El Jadida', name: 'Azemmour', latitude: 33.3001359, longitude: -8.3549375 },
  { dranef: 'Grand Casablanca-Settat', province: 'Settat', name: 'Machraâ Ben Abbou', latitude: 32.6458726, longitude: -7.7988412 },
  { dranef: 'Grand Casablanca-Settat', province: 'Nouaceur', name: 'Bouskoura' },
  { dranef: 'Grand Casablanca-Settat', province: 'Mediouna', name: 'Mediouna' },
  { dranef: 'Grand Casablanca-Settat', province: 'Benslimane', name: 'Ain Tizgha', latitude: 33.6573337, longitude: -7.0821446 },
  { dranef: 'Béni Mellal-Khénifra', province: 'Azilal', name: 'Azilal', latitude: 31.9637371, longitude: -6.5618999 },
  { dranef: 'Béni Mellal-Khénifra', province: 'Béni Mellal', name: 'Deroua', latitude: 32.3242574, longitude: -6.5696765 },
  { dranef: 'Béni Mellal-Khénifra', province: 'Béni Mellal', name: 'El Ksiba' },
  { dranef: 'Béni Mellal-Khénifra', province: 'Khénifra', name: 'My Bouazza', latitude: 33.2299877, longitude: -6.212652 },
  { dranef: 'Béni Mellal-Khénifra', province: 'Khénifra', name: 'Aghbal', latitude: 33.0296404, longitude: -5.4901692 },
  { dranef: 'Béni Mellal-Khénifra', province: 'Khénifra', name: 'Khénifra', latitude: 32.9416096, longitude: -5.6639091 },
  { dranef: 'Béni Mellal-Khénifra', province: 'Khénifra', name: 'Tafechna', latitude: 32.9224729, longitude: -5.5135561 },
  { dranef: 'Béni Mellal-Khénifra', province: 'Khouribga', name: 'Oued Zem', latitude: 32.8505605, longitude: -6.568629 },
  { dranef: 'Dakhla-Oued Ed Dahab', province: 'Oued Ed-Dahab', name: 'Tawerta', latitude: 23.795822, longitude: -15.910485 },
  { dranef: 'Dakhla-Oued Ed Dahab', province: 'Aousserd', name: 'Bir Guendouz' },
  { dranef: 'Drâa-Tafilalet', province: 'Ouarzazate', name: 'Telouate', latitude: 31.2639975, longitude: -7.3550156 },
  { dranef: 'Drâa-Tafilalet', province: 'Ouarzazate', name: 'Taghramet', latitude: 30.9131274, longitude: -6.9494127 },
  { dranef: 'Drâa-Tafilalet', province: 'Errachidia', name: 'Errachidia', latitude: 31.9438633, longitude: -4.4155336 },
  { dranef: 'Drâa-Tafilalet', province: 'Midelt', name: 'Zaouiat Sidi Hamza', latitude: 32.435861, longitude: -4.7123907 },
  { dranef: 'Drâa-Tafilalet', province: 'Midelt', name: 'Midelt', latitude: 32.6759974, longitude: -4.7493414 },
  { dranef: 'Drâa-Tafilalet', province: 'Midelt', name: 'Ait oufella' },
  { dranef: 'Drâa-Tafilalet', province: 'Zagora', name: 'Zagora', latitude: 30.323137, longitude: -5.8448104 },
  { dranef: 'Guelmim-Oued Noun', province: 'Tan-Tan', name: 'Tan Tan' },
  { dranef: 'Guelmim-Oued Noun', province: 'Assa-Zag', name: 'Assa', latitude: 28.599817, longitude: -9.4172779 },
  { dranef: 'Guelmim-Oued Noun', province: 'Guelmim', name: 'Guelmim', latitude: 29.0051941, longitude: -10.0674409 },
  { dranef: 'Laayoune-Sakia El Hamra', province: 'Laâyoune', name: 'Foum El Oued', latitude: 27.1866699, longitude: -13.3402884 },
  { dranef: 'Laayoune-Sakia El Hamra', province: 'Smara', name: 'Rbieb', latitude: 26.7496665, longitude: -11.6960607 },
  { dranef: 'Laayoune-Sakia El Hamra', province: 'Boujdour', name: 'Boujdour', latitude: 26.0937006, longitude: -14.4120798 },
  { dranef: 'Marrakech-Safi', province: 'Essaouira', name: 'Ounagha', latitude: 31.536426, longitude: -9.5453549 },
  { dranef: 'Marrakech-Safi', province: 'El Kelaa des Sraghna', name: 'Ounasda', latitude: 32.1129725, longitude: -7.3139475 },
  { dranef: 'Marrakech-Safi', province: 'El Kelaa des Sraghna', name: 'Palmeraie', latitude: 31.667093, longitude: -7.966483 },
  { dranef: 'Marrakech-Safi', province: 'El Kelaa des Sraghna', name: 'Talilite', latitude: 31.2247072, longitude: -8.2493648 },
  { dranef: 'Marrakech-Safi', province: 'Marrakech', name: 'Tadmamt', latitude: 31.2372124, longitude: -7.8628506 },
  { dranef: 'Marrakech-Safi', province: 'Safi', name: 'Ouirs', latitude: 32.542492, longitude: -9.11451 },
  { dranef: 'Oriental', province: 'Taourirt', name: 'Taourirt', latitude: 34.425735, longitude: -2.886866 },
  { dranef: 'Oriental', province: 'Oujda-Angad', name: 'El Hamri', latitude: 34.6670962, longitude: -1.90194 },
  { dranef: 'Oriental', province: 'Nador', name: 'Sghanghan', latitude: 35.1592445, longitude: -3.002569 },
  { dranef: 'Oriental', province: 'Berkane', name: 'Tafoughalt', latitude: 34.8113822, longitude: -2.4061497 },
  { dranef: 'Oriental', province: 'Figuig', name: 'Bouarfa', latitude: 32.5643321, longitude: -1.9205794 },
  { dranef: 'Oriental', province: 'Driouch', name: 'Anoual (Talilit)', latitude: 35.1313177, longitude: -3.602482 },
  { dranef: 'Rabat-Salé-Kénitra', province: 'Sidi Slimane', name: 'Dait Zerzour 1', latitude: 34.348279, longitude: -5.9208411 },
  { dranef: 'Rabat-Salé-Kénitra', province: 'Sidi Slimane', name: 'Dait Zerzour 2', latitude: 34.3474226, longitude: -6.3082304 },
  { dranef: 'Rabat-Salé-Kénitra', province: 'Rabat', name: 'Sidi Amira', latitude: 34.0504461, longitude: -6.6723879 },
  { dranef: 'Rabat-Salé-Kénitra', province: 'Rabat', name: 'Pépinière Moderne Sidi Amira', latitude: 34.0449874, longitude: -6.6770748 },
  { dranef: 'Rabat-Salé-Kénitra', province: 'Kénitra', name: 'Dar Salem', latitude: 34.2056248, longitude: -6.3306338 },
  { dranef: 'Rabat-Salé-Kénitra', province: 'Khémisset', name: 'Oued Beht', latitude: 33.886668, longitude: -5.921886 },
  { dranef: 'Rabat-Salé-Kénitra', province: 'Khémisset', name: 'Chatba', latitude: 33.747501, longitude: -6.6535414 },
  { dranef: 'Fès-Meknès', province: 'Ifrane', name: 'Azrou', latitude: 33.4283323, longitude: -5.240013 },
  { dranef: 'Fès-Meknès', province: 'Ifrane', name: 'Ain Leuh', latitude: 33.3093638, longitude: -5.3420655 },
  { dranef: 'Fès-Meknès', province: 'Boulemane', name: 'Missour', latitude: 33.041334, longitude: -4.068403 },
  { dranef: 'Fès-Meknès', province: 'Boulemane', name: 'Tadoute', latitude: 33.512585, longitude: -4.528414 },
  { dranef: 'Fès-Meknès', province: 'Fès', name: 'Bensouda', latitude: 34.016186, longitude: -5.063633 },
  { dranef: 'Fès-Meknès', province: 'El Hajeb', name: 'Haj Kadour', latitude: 33.8371746, longitude: -5.4163381 },
  { dranef: 'Fès-Meknès', province: 'Sefrou', name: 'Béni Sohane', latitude: 33.775903, longitude: -4.258542 },
  { dranef: 'Fès-Meknès', province: 'Sefrou', name: 'El Kouf' },
  { dranef: 'Fès-Meknès', province: 'Taza', name: 'Bouhlou', latitude: 34.150229, longitude: -4.4070342 },
  { dranef: 'Fès-Meknès', province: 'Taza', name: 'Bab Azhar', latitude: 34.0727261, longitude: -4.2713407 },
  { dranef: 'Fès-Meknès', province: 'Taza', name: 'El kifane', latitude: 34.511244, longitude: -3.8647269 },
  { dranef: 'Fès-Meknès', province: 'Taounate', name: 'Sahel Boutaher', latitude: 34.505374, longitude: -4.8084175 },
  { dranef: 'Fès-Meknès', province: 'Taounate', name: 'Oudka', latitude: 34.7295195, longitude: -4.8195714 },
  { dranef: 'Souss-Massa', province: 'Tiznit', name: 'Barrage Youssef Ben Tachfine', latitude: 29.8553918, longitude: -9.5008891 },
  { dranef: 'Souss-Massa', province: 'Taroudant', name: 'Ait Hammadi', latitude: 30.4196076, longitude: -9.1945422 },
  { dranef: 'Souss-Massa', province: 'Tata', name: 'TATA', latitude: 29.7408158, longitude: -7.9681771 },
  { dranef: 'Tanger-Tetouan-Al Hoceima', province: 'Chefchaouen', name: 'Ain Rami', latitude: 35.1323188, longitude: -5.2722353 },
  { dranef: 'Tanger-Tetouan-Al Hoceima', province: 'Larache', name: 'Larache', latitude: 35.1876947, longitude: -6.1607666 },
  { dranef: 'Tanger-Tetouan-Al Hoceima', province: 'Ouazzane', name: 'M\'DA', latitude: 34.7975367, longitude: -5.7730166 },
  { dranef: 'Tanger-Tetouan-Al Hoceima', province: 'Tanger-Assilah', name: 'Charf Laakab', latitude: 35.6601683, longitude: -5.9155133 },
  { dranef: 'Tanger-Tetouan-Al Hoceima', province: 'Tétouan', name: 'Torreta', latitude: 35.5545539, longitude: -5.361487 },
  { dranef: 'Tanger-Tetouan-Al Hoceima', province: 'Al Hoceima', name: 'Targuiste', latitude: 34.931198, longitude: -4.312519 },
];

const findNurseryDetails = (name: string) => {
    const found = refNurseries.find(n => n.name === name);
    if (found) {
        return { dranef: found.dranef, province: found.province, latitude: found.latitude, longitude: found.longitude };
    }
    if (name === 'Fouarat') {
        return { dranef: 'Rabat-Salé-Kénitra', province: 'Kénitra', latitude: 34.3333, longitude: -6.55 }; // Approx coords for Fouarat
    }
    if (name.includes('El Hamri')) return findNurseryDetails('El Hamri');
    if (name.includes('Torreta')) return findNurseryDetails('Torreta');
    if (name.includes('Sahel Boutaher')) return findNurseryDetails('Sahel Boutaher');
    return { dranef: 'Inconnu', province: 'Inconnu', latitude: undefined, longitude: undefined };
};

const marketToNurseries: Record<string, string[]> = {
  '01/ANEF/2023': ['Machraâ Ben Abbou', 'Oued Zem'],
  '02/ANEF/2023': ['Fouarat'],
  '05/ANEF/2023': ['Azrou'],
  '06/ANEF/2023': ['Bab Azhar'],
  '07/ANEF/2023': ['Bouhlou'],
  '08/ANEF/2023': ['Sahel Boutaher'],
  '09/ANEF/2023': ['El Hamri'],
  '10/ANEF/2023': ['Torreta'],
  '11/ANEF/2023': ['Ait Hammadi'],
  '12/ANEF/2023': ['Foum El Oued'],
  '39/DRANEF-RSK/2023': ['Dar Salem'],
  '40/DRANEF-RSK/2023': ['Chatba'],
  '41/DRANEF-RSK/2023': ['Sidi Amira'],
  '01/DRANEF-BMK/2024': ['Azilal'],
  'Khem/01/2021/RSK': ['Chatba'],
  '19/2025/DRANEF-GON': ['Guelmim'],
  '06/2025/DRANEF-LSH': ['Rbieb'],
};

const marketData: Record<string, {species: string, quantity: number}[]> = {
  "01/ANEF/2023": [
    { "species": "Acacia cyanophylla", "quantity": 42000 },
    { "species": "Acacia gummifera", "quantity": 83000 },
    { "species": "Eucalyptus cladocalyx", "quantity": 5000 },
    { "species": "Eucalyptus gomphocephalla", "quantity": 200000 },
    { "species": "Eucalyptus rudis", "quantity": 175000 },
    { "species": "Eucalyptus sideroxylon", "quantity": 200000 },
    { "species": "Eucalyptus torquata", "quantity": 300000 },
    { "species": "Pinus halepensis", "quantity": 21000 },
    { "species": "Tetraclinis articulata", "quantity": 24000 }
  ],
  "01/DRANEF-BMK/2024": [
    { "species": "Acacia cyanophylla", "quantity": 19170 },
    { "species": "Cedrus atlantica", "quantity": 18380 },
    { "species": "Cupressus arizonica", "quantity": 500000 },
    { "species": "Cupressus atlantica", "quantity": 50000 },
    { "species": "Pinus halepensis", "quantity": 204170 },
    { "species": "Pinus pinaster var. maghrebiana", "quantity": 159200 },
    { "species": "Quercus rotundifolia", "quantity": 36600 },
    { "species": "Tetraclinis articulata", "quantity": 86310 }
  ],
  "02/ANEF/2023": [
    { "species": "Ceratonia siliqua", "quantity": 150000 },
    { "species": "Quercus suber", "quantity": 350000 },
    { "species": "Tetraclinis articulata", "quantity": 350000 }
  ],
  "05/ANEF/2023": [
    { "species": "Cedrus atlantica", "quantity": 200000 },
    { "species": "Cupressus arizonica", "quantity": 100000 },
    { "species": "Pinus halepensis", "quantity": 200000 },
    { "species": "Quercus rotundifolia", "quantity": 500000 },
    { "species": "Tetraclinis articulata", "quantity": 200000 }
  ],
  "06/ANEF/2023": [
    { "species": "Cedrus atlantica", "quantity": 150200 },
    { "species": "Cupressus arizonica", "quantity": 14500 },
    { "species": "Cupressus sempervirens", "quantity": 10000 },
    { "species": "Pinus halepensis", "quantity": 400000 },
    { "species": "Pinus pinaster var. maghrebiana", "quantity": 78800 },
    { "species": "Quercus rotundifolia", "quantity": 400000 },
    { "species": "Quercus suber", "quantity": 31500 },
    { "species": "Tetraclinis articulata", "quantity": 165000 }
  ],
  "07/ANEF/2023": [
    { "species": "Acacia cyanophylla", "quantity": 80000 },
    { "species": "Ceratonia siliqua", "quantity": 5300 },
    { "species": "Eucalyptus torquata", "quantity": 300000 },
    { "species": "Pinus halepensis", "quantity": 399700 },
    { "species": "Pinus pinaster var. maghrebiana", "quantity": 115000 }
  ],
  "08/ANEF/2023": [
    { "species": "Pinus halepensis", "quantity": 300000 },
    { "species": "Pinus pinaster var. maghrebiana", "quantity": 300000 },
    { "species": "Quercus rotundifolia", "quantity": 52000 },
    { "species": "Quercus suber", "quantity": 248000 }
  ],
  "09/ANEF/2023": [
    { "species": "Acacia cyanophylla", "quantity": 49500 },
    { "species": "Acacia horrida", "quantity": 12000 },
    { "species": "Ceratonia siliqua", "quantity": 2400 },
    { "species": "Eucalyptus torquata", "quantity": 55000 },
    { "species": "Pinus halepensis", "quantity": 330000 },
    { "species": "Schinus molle", "quantity": 40600 },
    { "species": "Tetraclinis articulata", "quantity": 400000 }
  ],
  "11/ANEF/2023": [
    { "species": "Acacia cyanophylla", "quantity": 191300 },
    { "species": "Acacia cyclops", "quantity": 152000 },
    { "species": "Acacia gummifera", "quantity": 34420 },
    { "species": "Acacia raddiana", "quantity": 44100 },
    { "species": "Argania spinosa", "quantity": 700000 },
    { "species": "Ceratonia siliqua", "quantity": 32760 },
    { "species": "Pinus halepensis", "quantity": 200000 },
    { "species": "Retama monosperma", "quantity": 32820 },
    { "species": "Tetraclinis articulata", "quantity": 33600 }
  ],
  "12/ANEF/2023": [
    { "species": "Acacia cyclops", "quantity": 10000 },
    { "species": "Acacia raddiana", "quantity": 182000 },
    { "species": "Lagunaria patersonii", "quantity": 10000 },
    { "species": "Nitraria retusa", "quantity": 18000 },
    { "species": "Parkinsonia aculata", "quantity": 5000 },
    { "species": "Prosopis juliflora", "quantity": 30000 },
    { "species": "Schinus molle", "quantity": 5000 },
    { "species": "Schinus terebinthifolius", "quantity": 10000 },
    { "species": "Tamarix aphylla", "quantity": 30000 }
  ],
  "39/DRANEF-RSK/2023": [
    { "species": "Acacia mollissima", "quantity": 130000 },
    { "species": "Eucalyptus camaldulensis", "quantity": 200000 },
    { "species": "Pinus halepensis", "quantity": 130000 },
    { "species": "Pinus pinaster var. atlantica", "quantity": 150000 }
  ],
  "40/DRANEF-RSK/2023": [
    { "species": "Acacia cyanophylla", "quantity": 5700 },
    { "species": "Acacia cyclops", "quantity": 4800 },
    { "species": "Acacia horrida", "quantity": 6300 },
    { "species": "Acacia mollissima", "quantity": 230000 },
    { "species": "Eucalyptus camaldulensis", "quantity": 236000 },
    { "species": "Eucalyptus gomphocephalla", "quantity": 77200 },
    { "species": "Eucalyptus sideroxylon", "quantity": 400000 },
    { "species": "Pinus halepensis", "quantity": 300000 }
  ],
  "41/DRANEF-RSK/2023": [
    { "species": "Acacia cyanophylla", "quantity": 18747 },
    { "species": "Acacia mollissima", "quantity": 10000 },
    { "species": "Casuarina cunninghamiana", "quantity": 80000 },
    { "species": "Cupressus sempervirens", "quantity": 50000 },
    { "species": "Eucalyptus camaldulensis", "quantity": 60000 },
    { "species": "Eucalyptus gomphocephalla", "quantity": 220000 }
  ],
  "Khem/01/2021/RSK": [
    { "species": "Acacia mollissima", "quantity": 25750 },
    { "species": "Eucalyptus sideroxylon", "quantity": 157134 },
    { "species": "Pinus halepensis", "quantity": 913858 }
  ],
  "19/2025/DRANEF-GON": [
    { "species": "Acacia raddiana", "quantity": 130000 },
    { "species": "Argania spinosa", "quantity": 130000 },
    { "species": "Ceratonia siliqua", "quantity": 3500 },
    { "species": "Prosopis juliflora", "quantity": 10000 },
    { "species": "Tamarix aphylla", "quantity": 24000 },
    { "species": "Cassia sp.", "quantity": 2500 }
  ],
  "06/2025/DRANEF-LSH": [
    { "species": "Acacia cyclops", "quantity": 5000 },
    { "species": "Acacia raddiana", "quantity": 195000 },
    { "species": "Balanites aegyptiaca", "quantity": 7000 },
    { "species": "Lagunaria patersonii", "quantity": 5000 },
    { "species": "Parkinsonia aculata", "quantity": 5000 },
    { "species": "Prosopis juliflora", "quantity": 15000 },
    { "species": "Schinus terebinthifolius", "quantity": 8000 },
    { "species": "Tamarix aphylla", "quantity": 10000 }
  ]
};


const generatedNurseries: Nursery[] = [];

Object.entries(marketData).forEach(([contractRef, speciesList]) => {
    const nurseriesForMarket = marketToNurseries[contractRef];
    if (!nurseriesForMarket) {
        console.warn(`No nursery mapping for market: ${contractRef}`);
        return;
    }

    speciesList.forEach(speciesItem => {
        const numNurseries = nurseriesForMarket.length;
        const quantityPerNursery = Math.floor(speciesItem.quantity / numNurseries);
        let remainder = speciesItem.quantity % numNurseries;

        nurseriesForMarket.forEach((nurseryName, index) => {
            const details = findNurseryDetails(nurseryName);
            let stock = quantityPerNursery;
            if(remainder > 0) {
                stock += 1;
                remainder -= 1;
            }
            
            if (stock > 0) {
              generatedNurseries.push({
                  id: `${contractRef}-${nurseryName.replace(/\s/g, '')}-${speciesItem.species.replace(/\s/g, '')}-${index}`,
                  dranef: details.dranef,
                  province: details.province,
                  name: nurseryName,
                  latitude: details.latitude,
                  longitude: details.longitude,
                  species: speciesItem.species,
                  initialStock: stock,
                  currentStock: stock,
                  contractRef: contractRef,
              });
            }
        });
    });
});

export const initialNurseries: Nursery[] = generatedNurseries;