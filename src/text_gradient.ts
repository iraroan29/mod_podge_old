import "frida-il2cpp-bridge";

// ---------------------------------------------------------
// Theme Enum
// ---------------------------------------------------------

export enum Theme {
    NoName,
    Normal,
    Pastel,
    NorthernLights,
    Valentines
}

// ---------------------------------------------------------
// Gradient Definitions
// ---------------------------------------------------------

const NoNameTxt: string[] = [
    "[f4e7fb]","[f3e4f0]","[f3e0e6]","[f2dcdb]","[f4d0cf]","[f5c5c3]","[f5bbbc]","[eeb5c8]","[e8aed5]","[e0aade]",
    "[d7a9e2]","[cea8e7]","[c7aceb]","[c6b7f1]","[c4c2f7]","[c4c2f7]","[c6b7f1]","[c7aceb]","[cea8e7]","[d7a9e2]",
    "[e0aade]","[e8aed5]","[eeb5c8]","[f5bbbc]","[f5c5c3]","[f4d0cf]","[f2dcdb]","[f3e0e6]","[f3e4f0]","[f4e7fb]" 
];

const NormText: string[] = [
    "[f6627c]","[ea677f]","[de6c82]","[d27184]","[c67687]","[ba7b8a]","[ae808d]","[a3858f]","[978a92]","[8b8f95]",
    "[7f9498]","[73999a]","[679e9d]","[5ba3a0]","[5da69a]","[60a995]","[62ad8f]","[65b08a]","[67b384]","[69b67e]",
    "[6cba79]","[6ebd73]","[70c06d]","[73c368]","[75c762]","[78ca5d]","[7acd57]","[78ca5d]","[75c762]","[73c368]",
    "[70c06d]","[6ebd73]","[6cba79]","[69b67e]","[67b384]","[65b08a]","[62ad8f]","[60a995]","[5da69a]","[5ba3a0]",
    "[679e9d]","[73999a]","[7f9498]","[8b8f95]","[978a92]","[a3858f]","[ae808d]","[ba7b8a]","[c67687]","[d27184]",
    "[de6c82]","[ea677f]","[f6627c]"
];

const PastelTxt: string[] = [
    "[abffa6]","[a7feae]","[a3feb6]","[9ffdbe]","[9bfdc7]","[97fccf]","[93fcd7]","[8ffbdf]","[8ff6e3]","[8ff2e7]",
    "[8eedea]","[8ee8ee]","[8ee3f2]","[8edff6]","[8ddaf9]","[8dd5fd]","[8ed0fd]","[90cbfe]","[91c6fe]","[93c0fe]",
    "[94bbfe]","[96b6ff]","[97b1ff]","[9faafe]","[a6a4fd]","[ae9dfc]","[b596fb]","[bd8ffa]","[c489f9]","[cc82f8]",
    "[d286f7]","[d88af6]","[de8ef5]","[e492f5]","[e996f4]","[ef9af3]","[f59ef2]","[fba2f1]","[f0afe6]","[e4bddc]",
    "[d9cad1]","[cdd7c6]","[c2e4bb]","[b6f2b1]","[abffa6]"
];

const NorthernLightsTxt: string[] = [
    "[106cb2]","[1075ad]","[107fa7]","[0f88a2]","[0f919c]","[0f9a97]","[0fa491]","[0fad8c]","[0eb686]","[0ebf81]",
    "[0ec27f]","[0ebe82]","[0ebb85]","[0eb787]","[0eb38a]","[0daf8c]","[0dab8f]","[0da892]","[0da494]","[0da097]",
    "[12a88c]","[17b081]","[1cb876]","[21c06a]","[26c75f]","[2bcf54]","[30d749]","[35df3e]","[3ae733]","[3be733]",
    "[36e03f]","[32d94b]","[2dd157]","[29ca63]","[24c26e]","[20bb7a]","[1bb486]","[17ac92]","[12a59e]","[109b93]",
    "[0f9188]","[0d887d]","[0b7e72]","[0a7467]","[086a5c]","[066051]","[055746]","[034d3b]","[034a3d]","[044e4a]",
    "[065157]","[075564]","[095971]","[0a5d7e]","[0c618b]","[0d6498]","[0f68a5]","[106cb2]"
];

const ValentinesTxt: string[] = [
    "[d26a76]","[d6777f]","[da8489]","[de9092]","[e29d9c]","[e6aaa5]","[e9b7ae]","[edc3b8]","[f1d0c1]","[f5ddcb]",
    "[f9ead4]","[fdf7dd]","[fff9e1]","[fff2df]","[ffebdd]","[ffe3db]","[ffdcd9]","[ffd4d7]","[ffcdd5]","[ffc6d3]",
    "[ffbed1]","[ffb7cf]","[ffafcd]","[ffa8cb]","[fca2c6]","[f99cc1]","[f696bb]","[f390b6]","[f08ab1]","[ed85ac]",
    "[ea7fa6]","[e779a1]","[e4739c]","[e16d97]","[de6792]","[de6792]","[e16d97]","[e4739c]","[e779a1]","[ea7fa6]",
    "[ec85ac]","[ef8cb1]","[f292b6]","[f598bb]","[f79ec1]","[faa4c6]","[fdaacb]","[fdb1cd]","[fdb8cf]","[fec0d1]",
    "[fec7d3]","[feced5]","[fed5d7]","[feddd9]","[fee4db]","[ffebdd]","[fff2df]","[fff9e1]","[fdf7dd]","[f9ead4]",
    "[f5ddcb]","[f1d0c1]","[edc3b8]","[e9b7ae]","[e6aaa5]","[e29d9c]","[de9092]","[da8489]","[d6777f]","[d26a76]" 
]

// ---------------------------------------------------------
// Theme State
// ---------------------------------------------------------

export let currentTheme: Theme = Theme.NoName;

const Gradients = [
    NoNameTxt,
    NormText,
    PastelTxt,
    NorthernLightsTxt,
    ValentinesTxt
];

// ---------------------------------------------------------
// Set Theme
// ---------------------------------------------------------

export function setTheme(theme: Theme) {
    currentTheme = theme;
}

// ---------------------------------------------------------
// Get Gradient
// ---------------------------------------------------------

export function textGrad(): string[] {
    const themedTxtGrad = Gradients[currentTheme];
    if (themedTxtGrad)
        return themedTxtGrad;

    return ["ffffff"];
}