import "frida-il2cpp-bridge";
import { randomIntGenerator } from ".";

// ---------------------------------------------------------
// Theme Enum
// ---------------------------------------------------------

export enum Theme {
    NoName,
    Pastel,
    NorthernLights,
    Valentines,
    Size
}

function helperHexCode(){
    let codeAll = '';
    // Get 6 hexcode values
    for(let i = 0; i < 6; i++){
        let singleCode = randomIntGenerator(0, 15);
        if(singleCode == 10) codeAll += "a";
        else if(singleCode == 11) codeAll += "b";
        else if(singleCode == 12) codeAll += "c";
        else if(singleCode == 13) codeAll += "d";
        else if(singleCode == 14) codeAll += "e";
        else if(singleCode == 15) codeAll += "f";
        else codeAll += singleCode;
    }
    return codeAll;
}

// ---------------------------------------------------------
// Name Sets
// ---------------------------------------------------------

const StealName: string[] = [
    "[i][b][u][000000]亗[807f00]『[fffd00]L[ff7f00]E[ff0000]G[00ffe7]E[7d80f3]N[fa00ff]D[7d0080]』[000000]亗[b][cf00ff]⎝[d51fcf]ツ[db3e9f]⎠[e25d6f]♚[e87c3f]♕[ee9b0f]♔ [f5c309]༄[f8d706]M[fceb03]R[ffff00]♔[d5ff00]︎[aaff00]⁂[80ff00]༆[55ff00]❦[2bff00]︎[00ff00]L[00ff33]E[00ff66]G[00ff99]E[00ffcc]N[00ffff]D[00ccff]♕[0099ff]︎[0066ff]⁂ [0000ff]♔[3300cc]♕[660099]♚[990066]⎝[cc0033]ツ[ff0000]",
    "[b][09a9e7]♤[1e94d6]Č[4766b0]Ø[5c4d9a]Ɗ[75489a]Ɛ [994db2]Ɓ[a557ca]Ř[763cd7]Ɛ[4621e3]Ą[564acd]Ƙ[6673b6]Ɛ[5aa0cc]Ř[4dcde1]♤  >>>",
    "[b][u][b][ffd87b]☾[f0d686]愛[e1d490]S[d2d29b]h[c3d0a5]h [a5ccbb]I[96cac5]m [78c6da]S[69c4e5]l[6dbbe8]e[72b2eb]e[76aaee]p[7aa1f1]i[7f98f3]n[838ff6]g[8787f9]ツ[8c7efc]愛[9075ff]☽",
    "[b][i][354048]°[3a4b56]༄[3f5564]⚚[607c90]°[6f93a5]A[7eaaba]d[8fb8c3]σ[9fc6cb]l[9cc8cd]ƒ [98c9cf]H[9cc8cd]ι[9fc6cb]т[8fb8c3]l[7eaaba]ε[6f93a5]я[607c90]°[3f5564]⚚[3a4b56]࿐[354048]°",
    "[b][330202]MOD [000000]| [5a0303]Ǥ[690404]Ø[780404]Đ [960505]Ŵ[850404]Ø[750404]Ł[640303]₣"
];
const NoName: string[] = [
    `[fff5c3]͠[f6e7c1]α[eddabe]ρ[e4ccbc]ɾ[dbbfb9]ɩ[d2b1b7]c[caa4b4]ɩ[c196b2]t[b888af]ყ[af7bad] [a66daa]§[9d60a8]¶[9452a5]꧂ `,
    `[ca26ff]͠[ce37f8]α[d348f2]ρ[d759eb]ɾ[dc6ae5]ɩ[e07bde]c[e58dd8]ɩ[e99ed1]t[edafca]ყ[f2c0c4] [f6d1bd]§[fbe2b7]¶[fff3b0]꧂ `,
    `[ffc703]͠[ffbc03]α[ffb103]ρ[ffa602]ɾ[ff9b02]ɩ[ff9002]c[ff8502]ɩ[ff7901]t[ff6e01]ყ[ff6301] [ff5801]§[ff4d00]¶[ff4200]꧂ `,
    `[ff0059]͠[ff0652]α[ff0b4a]ρ[ff1143]ɾ[ff163b]ɩ[ff1c34]c[ff212d]ɩ[ff2725]t[ff2c1e]ყ[ff3216] [ff370f]§[ff3d07]¶[ff4200]꧂ `,
    `[ffd4dd]͠[f9d1df]α[f4cee1]ρ[eecbe4]ɾ[e8c7e6]ɩ[e3c4e8]c[ddc1ea]ɩ[d7beec]t[d2bbee]ყ[ccb8f1] [c6b4f3]§[c1b1f5]¶[bbaef7]꧂ `,
    `[6788f0]͠[728ced]α[7d90eb]ρ[8894e8]ɾ[9397e5]ɩ[9e9be3]c[a99fe0]ɩ[b4a3dd]t[bfa7db]ყ[caabd8] [d5aed5]§[e0b2d3]¶[ebb6d0]꧂ `,
    `[ec5995]͠[ed6096]α[ed6698]ρ[ee6d99]ɾ[ee749b]ɩ[ef7a9c]c[ef819e]ɩ[f0889f]t[f08ea0]ყ[f195a2] [f19ca3]§[f2a2a5]¶[f2a9a6]꧂ `,
    `[87ef9d]͠[8ce994]α[92e48a]ρ[97de81]ɾ[9dd878]ɩ[a2d36e]c[a8cd65]ɩ[adc75c]t[b2c252]ყ[b8bc49] [bdb640]§[c3b136]¶[c8ab2d]꧂ `,
    `[ff5a10]͠[ff6119]α[ff6723]ρ[ff6e2c]ɾ[ff7435]ɩ[ff7b3e]c[ff8148]ɩ[fe8851]t[fe8e5a]ყ[fe9563] [fe9b6d]§[fea276]¶[fea87f]꧂ `,
    `[14114a]͠[121951]α[112257]ρ[0f2a5e]ɾ[0e3264]ɩ[0c3a6b]c[0b4372]ɩ[094b78]t[07537f]ყ[065b85] [04648c]§[036c92]¶[017499]꧂ `,
    `[2ac7da]͠[2ec2dc]α[33bdde]ρ[37b8df]ɾ[3bb3e1]ɩ[40aee3]c[44a9e5]ɩ[48a3e6]t[4d9ee8]ყ[5199ea] [5594ec]§[5a8fed]¶[5e8aef]꧂ `,
    `[d0f6e3]͠[c7ede4]α[bde4e5]ρ[b4dbe6]ɾ[aad2e7]ɩ[a1c9e8]c[97c0e9]ɩ[8eb7ea]t[84aeeb]ყ[7ba5ec] [719ced]§[6893ee]¶[5e8aef]꧂ `,
    `[d2fffc]͠[aff3fd]α[8ce6fd]ρ[69dafe]ɾ[46cdfe]ɩ[23c1ff]c[00b4ff]ɩ[00c1d4]t[00cdaa]ყ[00da80] [00e655]§[00f32b]¶[00ff00]꧂ `,
    `[ecb315]͠[e99f24]α[e78b33]ρ[e47742]ɾ[e16351]ɩ[df4f60]c[dc3b6f]ɩ[e14d64]t[e65f5a]ყ[eb714f] [f08244]§[f5943a]¶[faa62f]꧂ `,
    `[fbe240]͠[e9e44d]α[d7e75b]ρ[c5e968]ɾ[b3eb75]ɩ[a1ee83]c[8ff090]ɩ[7af2a0]t[64f4b0]ყ[4ff6c0] [3af8cf]§[24fadf]¶[0ffcef]꧂ `,
    `[f8599e]͠[e653a5]α[d34dad]ρ[c147b4]ɾ[ae41bb]ɩ[9c3bc3]c[8935ca]ɩ[7c38bf]t[6f3ab4]ყ[633da9] [563f9d]§[494292]¶[3c4487]꧂ `,
    `[dabbee]͠[e0c6ea]α[e5d0e7]ρ[ebdbe3]ɾ[f1e5df]ɩ[f6f0dc]c[fcfad8]ɩ[f3f8dd]t[e9f5e2]ყ[e0f3e8] [d6f0ed]§[cdeef2]¶[c3ebf7]꧂ `,
    `[ffe48a]͠[f8da90]α[f2d095]ρ[ebc69b]ɾ[e4bca1]ɩ[deb2a6]c[d7a8ac]ɩ[cfa2af]t[c89cb2]ყ[c096b5] [b890b7]§[b18aba]¶[a984bd]꧂ `,
    `[f5f5e0]͠[c5c6ce]α[9696bd]ρ[6667ab]ɾ[6d569c]ɩ[74448d]c[7b337e]ɩ[68266d]t[551a5c]ყ[420d4b] [370b44]§[2c083c]¶[210635]꧂ `
];

const PastelName: string[] = [
    "[fffb77]✧[fff576]˚[ffe873]༘[ffe271]⋆[ffdc70]｡[ffd66e]˚[ffc96c]ƛ[ffc36a]ρ[ffbd69]ɾ[ffb667]ɩ[ffb066]c[ffa763]ɩ[ff9d61]t[ff945e]ყ[ff8259]˚[ff7857]｡[ff6f54]⋆[ff5d4f]༘[ff534d]˚[ff4a4a]✧",
    "[c6a2d5]✧[b9a9d4]˚[9fb7d3]༘[93bdd2]⋆[86c4d2]｡[79cbd1]˚[7ecdbd]ƛ[81ceb3]ρ[83ceaa]ɾ[86cfa0]ɩ[88d096]c[99c597]ɩ[aaba98]t[bbb098]ყ[dd9a9a]˚[dd929b]｡[dd899c]⋆[dc789d]༘[dc709e]˚[dc679f]✧",
    "[f48e8e]✧[f3928d]˚[f19a8a]༘[f19f88]⋆[f0a387]｡[efa785]˚[edaf82]ƛ[ecb381]ρ[ecb87f]ɾ[ebbc7e]ɩ[eac07c]c[e4c381]ɩ[dec786]t[d8ca8a]ყ[ccd194]˚[c5d499]｡[bfd89e]⋆[b3dea7]༘[ade2ac]˚[a7e5b1]✧",
    "[fda3b4]✧[feacac]˚[ffbd9b]༘[ffc693]⋆[ffd48e]｡[ffe389]˚[ffff7f]ƛ[e7ff87]ρ[d0ff90]ɾ[b8ff98]ɩ[a0ffa0]c[a2fec0]ɩ[a4fddf]t[a6fcff]ყ[a7ddff]˚[a8ceff]｡[a8beff]⋆[ccbeff]༘[ddbeff]˚[efbeff]✧",
    "[abffa6]✧[a5feb1]˚[9afdc8]༘[95fcd4]⋆[8ffbdf]｡[8ff2e7]˚[8edff6]ƛ[8dd5fd]ρ[8fcefd]ɾ[91c7fe]ɩ[93bffe]c[95b8ff]ɩ[97b1ff]t[a4a5fd]ყ[bf8efa]˚[cc82f8]｡[d588f7]⋆[e895f4]༘[f29cf2]˚[fba2f1]✧",
    "[87bdf9]✧[8fc3ec]˚[9fced2]༘[a7d3c6]⋆[afd9b9]｡[b7deac]˚[c7e992]ƛ[cfef85]ρ[d7f479]ɾ[dffa6c]ɩ[e7ff5f]c[e4f66c]ɩ[e1ec78]t[dee385]ყ[d8d19e]˚[d4c7ab]｡[d1beb7]⋆[cbacd1]༘[c8a2dd]˚[c599ea]✧",
    "[a6fcff]✧[a6fcff]˚[a6fcff]༘[a6fcff]⋆[a6fcff]｡[a6fcff]˚[a6fcff]ƛ[a6f3ff]ρ[a7eaff]ɾ[a7e1ff]ɩ[a7d9ff]c[a7d0ff]ɩ[a8c7ff]t[a8beff]ყ[a8beff]˚[a8beff]｡[a8beff]⋆[a8beff]༘[a8beff]˚[a8beff]✧",
    "[abffa6]✧[a9ffab]˚[a4feb4]༘[a2feb9]⋆[9ffdbe]｡[9dfdc3]˚[98fccc]ƛ[96fcd1]ρ[94fcd6]ɾ[91fbda]ɩ[8ffbdf]c[8ff8e2]ɩ[8ff4e4]t[8ef1e7]ყ[8eeaed]˚[8ee6ef]｡[8ee3f2]⋆[8ddcf8]༘[8dd8fa]˚[8dd5fd]✧",
    "[eeabd5]✧[eaacd6]˚[e2add7]༘[deadd8]⋆[daaed9]｡[d6aeda]˚[ceafdb]ƛ[c5b5de]ρ[bcbae1]ɾ[b3c0e4]ɩ[aac5e7]c[a1cbea]ɩ[98d0ed]t[8fd6f0]ყ[8edef2]˚[8de2f3]｡[8de7f4]⋆[8beff6]༘[8bf3f7]˚[8af7f8]✧",
    "[b0ffff]✧[b3f2ff]˚[b9d9ff]༘[bcccff]⋆[bfbfff]｡[bbcff1]˚[b4efd4]ƛ[b0ffc5]ρ[b0ffd1]ɾ[b0ffdc]ɩ[b0ffe8]c[b0fff3]ɩ[b0ffff]t[b4efff]ყ[bbcfff]˚[bfbfff]｡[bcccf3]⋆[b6e5dc]༘[b3f2d1]˚[b0ffc5]✧",
    "[f89cc9]✧[f99ecb]˚[fba2ce]༘[fda4d0]⋆[fea6d1]｡[ffa8d3]˚[ffb3d8]ƛ[ffb8db]ρ[ffbdde]ɾ[ffc3e0]ɩ[ffc8e3]c[ffcde5]ɩ[ffd1e8]t[ffd6ea]ყ[ffdfef]˚[fed1e2]｡[fdc3d4]⋆[faa8b9]༘[f99aac]˚[f88c9e]✧"
];

const NorthernLightsName: string[] = [
    "[d666cd]✧[c55fc4]*[b458bc]ੈ[a351b3]ƛ[924aab]ρ[864ea4]ɾ[826aa0]ɩ[7f859c]c[7ca097]ɩ[78bc93]t[78c589]ყ[7dc46f]ೃ[7fc362]༄[81c355]✩",
    "[1d1640]✧[261b4d]*[2f205b]ੈ[382568]ƛ[342672]ρ[232378]ɾ[11207d]ɩ[001d83]c[104082]ɩ[216381]t[318680]ყ[6eb49c]ೃ[91c7b0]༄[b4dac3]✩",
    "[000000]✧[12040a]*[230914]ੈ[350d1e]ƛ[371525]ρ[292128]ɾ[1c2d2c]ɩ[0e392f]c[2b3a3a]ɩ[483b45]t[653c50]ყ[6e645c]ೃ[6a7e61]༄[669966]✩",
    "[b5b9dc]✧[81b7cc]*[4eb5bc]ੈ[1ab3ac]ƛ[10aca9]ρ[30a0b3]ɾ[5094bc]ɩ[7088c6]c[507aab]ɩ[316d91]t[115f76]ყ[2c7468]ೃ[498667]༄[669966]✩",
    "[b5b9dc]✧[81b7cc]*[4eb5bc]ੈ[1ab3ac]ƛ[10aca9]ρ[30a0b3]ɾ[5094bc]ɩ[7088c6]c[507aab]ɩ[316d91]t[115f76]ყ[124b6a]ೃ[1d436b]༄[283a6c]✩",
    "[01213a]✧[012a32]*[01332b]ੈ[013c23]ƛ[014527]ρ[014d36]ɾ[005546]ɩ[005d55]c[02746d]ɩ[058c84]t[07a39c]ყ[40ca63]ೃ[65db35]༄[8aed07]✩"

    
]

const ValentinesName: string [] = [
    "[f48fb1]♡[f387ab]୨[f37ea5]୧ [f16d9a]ƛ[f06594]ρ[e8588b]ɾ[db4a80]ɩ[cf3b75]c[c22c69]ɩ[b51e5e]t[ab1457]ყ [9d1154]જ[961052]⁀[8f0f51]➴",
    "[d52a3e]˚[dc4d59]ʚ[e37075]ྀ[ea9490]ི[f1b7ab]♡[f8dac7]ƛ[fffde2]ρ[ffe8da]ɾ[ffd4d3]ɩ[ffbfcb]c[ffaac3]ɩ[ff96bc]t[ff81b4]ყ[ff6f9a]❤[ff4965]ɞ[ff374b]˚[ff2530]ྀ[ff1216]ི",
    "[dc4d59]༘[ea9490]ೀ[f1b7ab]⋆[f8dac7]｡ [fffde2]ƛ[ffe8da]ρ[ffd4d3]ɾ[ffbfcb]ɩ[ffaac3]c[ff96bc]ɩ[ff81b4]t[ff6f9a]ყ [ff4965]ೀ[ff374b]⋆[ff2530]｡[ff1216]˚",
    "[dc0437]꧁[e52158]༘[e93068]♡[ee3e79]ƛ[f24d89]ρ[ec437e]ɾ[e73873]ɩ[e12e67]c[dc235c]ɩ[d61951]t[ca1a4b]ყ[bf1b45]જ[b31b40]⁀[a81c3a]➴[9c1d34]꧂",
    "[bb6872]༘[a26364]➳[95615d]♡[956760]ƛ[ab7f79]ρ[c29791]ɾ[d8afa9]ɩ[efc7c2]c[f7d3ce]ɩ[f9d8d4]t[fbddd9]ყ[fde3df]⁀[ffe8e5]➷"
];

// ---------------------------------------------------------
// Tail Sets
// ---------------------------------------------------------

const NoTail: string[] = [""];

const PastelTail: string[] = [
    "[ff8259]˚[ff7857]｡[ff6f54]⋆[ff5d4f]༘[ff534d]˚[ff4a4a]✧",
    "[dd9a9a]˚[dd929b]｡[dd899c]⋆[dc789d]༘[dc709e]˚[dc679f]✧",
    "[ccd194]˚[c5d499]｡[bfd89e]⋆[b3dea7]༘[ade2ac]˚[a7e5b1]✧",
    "[a7ddff]˚[a8ceff]｡[a8beff]⋆[ccbeff]༘[ddbeff]˚[efbeff]✧",
    "[bf8efa]˚[cc82f8]｡[d588f7]⋆[e895f4]༘[f29cf2]˚[fba2f1]✧",
    "[87bdf9]✧[8fc3ec]˚[9fced2]༘[a7d3c6]⋆[afd9b9]｡[b7deac]˚",
    "[a6fcff]✧[a6fcff]˚[a6fcff]༘[a6fcff]⋆[a6fcff]｡[a6fcff]˚",
    "[abffa6]✧[a9ffab]˚[a4feb4]༘[a2feb9]⋆[9ffdbe]｡[9dfdc3]˚",
    "[eeabd5]✧[eaacd6]˚[e2add7]༘[deadd8]⋆[daaed9]｡[d6aeda]˚",
    "[bbcfff]˚[bfbfff]｡[bcccf3]⋆[b6e5dc]༘[b3f2d1]˚[b0ffc5]✧",
    "[ffdfef]˚[fed1e2]｡[fdc3d4]⋆[faa8b9]༘[f99aac]˚[f88c9e]✧"
];

const NorthernLightsTail: string[] = [
    "[d666cd]✧[c55fc4]*[b458bc]ੈ[a351b3]",
    "[7dc46f]ೃ[7fc362]༄[81c355]✩",
    "[6eb49c]ೃ[91c7b0]༄[b4dac3]✩",
    "[1d1640]✧[261b4d]*[2f205b]ੈ[382568]",
    "[6e645c]ೃ[6a7e61]༄[669966]✩",
    "[b5b9dc]✧[81b7cc]*[4eb5bc]ੈ",
    "[124b6a]ೃ[1d436b]༄[283a6c]✩",
    "[01213a]✧[012a32]*[01332b]ੈ",
    "[40ca63]ೃ[65db35]༄[8aed07]✩"



];

const ValentinesTail: string [] = [
    "[9d1154]જ[961052]⁀[8f0f51]➴",
    "[d52a3e]˚[dc4d59]ʚ[e37075]ྀ[ea9490]ི[f1b7ab]♡",
    "[ff4965]ೀ[ff374b]⋆[ff2530]｡[ff1216]˚",
    "[bf1b45]જ[b31b40]⁀[a81c3a]➴[9c1d34]꧂",
    "[dc0437]✗[f24d89]♡[d61951]✗[9c1d34]♡  ",
    "[bb6872]༘[a26364]➳[95615d]♡"

];

// ---------------------------------------------------------
// Steal Name Tail
// ---------------------------------------------------------

const StealNameTail: string[] = [
    ""
];

// ---------------------------------------------------------
// Theme State
// ---------------------------------------------------------

export let currentTheme: Theme = Theme.NoName;

const Names = [
    NoName,
    PastelName,
    NorthernLightsName,
    ValentinesName
];

const Tails = [
    NoTail,
    PastelTail,
    NorthernLightsTail,
    ValentinesTail
];

// ---------------------------------------------------------
// Set Theme
// ---------------------------------------------------------

export function setTheme(theme: Theme) {
    currentTheme = theme;
}

// ---------------------------------------------------------
// Get Name
// ---------------------------------------------------------

export function name(): Il2Cpp.String {
    const themedName = Names[currentTheme];

    if (themedName) {
        const name = themedName[randomIntGenerator(0, themedName?.length - 2)]?.trim();

        if (typeof name === "string") {
            return Il2Cpp.string(name);
        }
    }

    return Il2Cpp.string("");
}

//"[b][sub][i][100e10]๖[1f2930]ۣ[2e4550]ۜ[3d6070]ঔ[4c7c90]ৣ[5b97b0]͜[5b97b0]͡[5b97b0]M[5b97b0]ࣧ[5b97b0]ყ[5b97b0]ࣨ[5b83a8]D[5c6f9f]ơ[5c5b97]ꥌ[5d478e]ິ[5d3386]ຼ[5d3386]໊[5d3386]ơ[5d3386]ຼ[5d3386]ั[5d3386]ɱ[4e2c6e]็[3e2457]์[2f1d3f]ᰶ[1f1528][100e10]࿔"

// ---------------------------------------------------------
// Get Tail
// ---------------------------------------------------------

export function tail(): Il2Cpp.String {
    const themedTail = Tails[currentTheme];

    if (themedTail && currentTheme !== Theme.NoName) {
        const tail = themedTail[randomIntGenerator(0, themedTail?.length - 2)]?.trim();

        if (typeof tail === "string") {
            return Il2Cpp.string(tail);
        }
    }

    return Il2Cpp.string("");
}