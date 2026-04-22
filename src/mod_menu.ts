import "frida-il2cpp-bridge";
import * as Pet from "./button_pet";
import * as ThemeSelector from "./theme_selector";
import { BannerMessage } from "./chat_input";
import { wolf } from "./player_wolf_new";
import { networking_peer } from "./networking_peer";
import * as AnimalControl from "./control_animals";


//
// =========================================================
//  Assemblies & Class References
// =========================================================
//

const AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
const UnityCore = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const MonoBehaviour = UnityCore.image.class("UnityEngine.MonoBehaviour");
const PhotonViewCls  = AssemblyCSharp.image.class("PhotonView");
const Renderer = UnityCore.image.class("UnityEngine.Renderer");
const PhysicsModule = Il2Cpp.domain.assembly("UnityEngine.PhysicsModule");
const Physics       = PhysicsModule.image.class("UnityEngine.Physics");
const LayerMask = UnityCore.image.class("UnityEngine.LayerMask")

const GUIClass = Il2Cpp.domain
    .assembly("UnityEngine.IMGUIModule")
    .image.class("UnityEngine.GUI");

const RectClass = UnityCore.image.class("UnityEngine.Rect");
const MasterJoinClass = AssemblyCSharp.image.class("Master_Join");
const PhotonNetworkClass = AssemblyCSharp.image.class("PhotonNetwork");

const onGUIMethod = MasterJoinClass.method("OnGUI");

//
// =========================================================
//  GUI Helper Functions
// =========================================================
//

function specificAnimalName(){
    if(selectedControlAnimal == AnimalControl.Animal.WeakAnimals){
        return Pet.getWAName(selectedWeakAnimal);
    }
    if(selectedControlAnimal == AnimalControl.Animal.AttackAnimals){
        return Pet.getAAName(selectedAttackAnimal);
    }
    if(selectedControlAnimal == AnimalControl.Animal.Monster_Insect){
        return Pet.getMIName(selectedMIAnimal);
    }
    if(selectedControlAnimal == AnimalControl.Animal.Xenokarce){
        return Pet.getXenoName(selectedXenoAnimal);
    }
    if(selectedControlAnimal == AnimalControl.Animal.Demon){
        return Pet.getDemonName(selectedDemonAnimal);
    }
    return "";
}

function convertHexToUnityRich(str: string) {
    // Remove [-]
    str = str.replace(/\[-\]/g, "");

    // Convert [b], [i], [u] → <b>, <i>, <u>
    str = str.replace(/\[b\]/gi, "<b>");
    str = str.replace(/\[i\]/gi, "<i>");
    str = str.replace(/\[u\]/gi, "<u>");

    // Convert [/b], [/i], [/u] → </b>, </i>, </u>
    str = str.replace(/\[\/b\]/gi, "</b>");
    str = str.replace(/\[\/i\]/gi, "</i>");
    str = str.replace(/\[\/u\]/gi, "</u>");

    let output = "";
    let currentColor = null;

    // Match [RRGGBB]
    const regex = /\[([0-9A-Fa-f]{6})\]/g;

    let lastIndex = 0;
    let match;

    while ((match = regex.exec(str)) !== null) {
        const hex = match[1];
        const index = match.index;

        // Append text between previous match and this one
        output += str.substring(lastIndex, index);

        // Close previous color
        if (currentColor !== null) {
            output += "</color>";
        }

        // Open new color
        output += `<color=#${hex}>`;
        currentColor = hex;

        lastIndex = regex.lastIndex;
    }

    // Append remaining text
    output += str.substring(lastIndex);

    // Close final color
    if (currentColor !== null) {
        output += "</color>";
    }

    return output;
}

// Creates a UnityEngine.Rect value type
function createRect(
    x: number,
    y: number,
    width: number,
    height: number
): Il2Cpp.ValueType {
    const rect = RectClass.new().unbox();
    rect.method("set_x").invoke(x);
    rect.method("set_y").invoke(y);
    rect.method("set_width").invoke(width);
    rect.method("set_height").invoke(height);
    return rect;
}

// Draws a simple text label
function drawLabel(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string
): void {
    GUIClass.method<void>("Label", 2).invoke(
        createRect(x, y, width, height),
        Il2Cpp.string(text)
    );
}

// Draws a theme‑tinted button (Option 1)
function drawButton(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string
): boolean {

    // Apply theme tint (affects entire button)
    GUIClass.method("set_color").invoke(getThemeButtonColor());

    const result = GUIClass
        .method<boolean>("Button", 2)
        .invoke(createRect(x, y, width, height), Il2Cpp.string(text));

    // Reset to white so other UI isn't tinted
    GUIClass.method("set_color").invoke(makeColor(1, 1, 1, 1));

    return result;
}

// Draws a toggle control
function drawToggle(
    x: number,
    y: number,
    width: number,
    height: number,
    current: boolean,
    text: string
): boolean {
    return GUIClass
        .method<boolean>("Toggle", 3)
        .invoke(createRect(x, y, width, height), current, Il2Cpp.string(text));
}

// Draws a horizontal slider
function drawSlider(
    x: number,
    y: number,
    width: number,
    height: number,
    current: number,
    min: number,
    max: number
): number {
    return GUIClass
        .method<number>("HorizontalSlider", 4)
        .invoke(createRect(x, y, width, height), current, min, max);
}

//
// =========================================================
//  Theme Helpers
// =========================================================
//

const ColorClass = UnityCore.image.class("UnityEngine.Color");

// Creates a UnityEngine.Color struct
function makeColor(r: number, g: number, b: number, a: number = 1) {
    const col = ColorClass.alloc().unbox();
    col.field("r").value = r;
    col.field("g").value = g;
    col.field("b").value = b;
    col.field("a").value = a;
    return col;
}

// Returns the active theme's button tint color
function getThemeButtonColor() {
    switch (selectedTheme) {
        case ThemeSelector.Theme.WolfEyes:
            return makeColor(0.85, 0.70, 1.0, 1);   // soft purple
        case ThemeSelector.Theme.JellyFish:
            return makeColor(0.85, 0.70, 1.0, 1);   // soft purple
        case ThemeSelector.Theme.NorthernLights:
            return makeColor(0.47, 0.77, 0.57, 1);  // soft green
        default:
            return makeColor(1, 1, 1, 1);           // default white
    }
}

//
// =========================================================
//  Menu State & Modifiable Parameters
// =========================================================
//

let showSoloMenu = false;
let showControlMenu = false;
let showOthersMenu = false;
let gravityEnabled = true;

let selectedTheme = ThemeSelector.Theme.JellyFish;
let selectedSpawn = 0;
let selectedClone = 0;
export let selectedControlAnimal: AnimalControl.Animal = 0;
export let selectedWeakAnimal: Pet.WeakAnimals =  0;
export let selectedMIAnimal: Pet.MIAnimals =  0;
export let selectedDemonAnimal: Pet.DemonAnimals = 0;
export let selectedXenoAnimal: Pet.XenoAnimals = 0;
export let selectedAttackAnimal: Pet.AttackAnimals =  0;
export let playerOffset = 1.0;
let selectedPlayer = 0

export let mod_BodySize = 0.45;
export let mod_Speed = 50;
export let mod_Gravity = 20;
export let mod_PhotonID = -1;
export let mod_Phasing = false;

export let mod_BitePosEveryone = false;
export let mod_BitePosPoint = false;
export let mod_BitePosExp = false;
export let mod_Features = false;

export let mod_LightningOn = false;
export let mod_StealName = false;

export let mod_Points = 99999;
export let mod_Exp = 999999;
export let mod_Multiple = 400;

export let mod_JumpingOn = false;
export let mod_BannerChatOn = false;

export let mod_numSpawns = 0;

//
// =========================================================
//  Layout Constants
// =========================================================
//

const topAnchor = 220.0;
const topAnchor2 = topAnchor + 40;
const spacing = 50.0;
const controlWidth = 120;
const controlHeight = 40;

const leftSoloMenu = 10.0;
const leftOthersMenu = controlWidth + 20;

//
// =========================================================
//  UI Scaling Setup (150%)
// =========================================================
//

const GUIMatrixClass = Il2Cpp.domain
    .assembly("UnityEngine.IMGUIModule")
    .image.class("UnityEngine.GUI");

const Matrix4x4Class = UnityCore.image.class("UnityEngine.Matrix4x4");
const Vector3Class = UnityCore.image.class("UnityEngine.Vector3");


//
// =========================================================
//  Entry Point
// =========================================================
//

// Hooks Master_Join.OnGUI and draws the menu
export function createMenu() {

    hookGUILayout();

    onGUIMethod.implementation = function () {
        if(guiEnabled !== GUIClass.method("get_enabled").invoke()){
            guiEnabled = GUIClass.method("get_enabled").invoke() as boolean;
            // console.log(guiEnabled);
        }
        
        GUIClass.method("set_enabled").invoke(true);

        // Apply 150% global UI scaling
        const scale = 1.3;

        const vec = Vector3Class.alloc().unbox();
        vec.field("x").value = scale;
        vec.field("y").value = scale;
        vec.field("z").value = 1;

        const matrix = Matrix4x4Class.method("Scale").invoke(vec) as Il2Cpp.Object;
        GUIMatrixClass.method("set_matrix").invoke(matrix);

        // Call original OnGUI
        this.method("OnGUI").invoke();

        // Draw menu toggles
        drawBanWarningButton();
        drawSoloMenuToggle();
        // Hide control menu if solo menu
        if(!showSoloMenu){
            drawControlMenuToggle();
        }
        drawOthersMenuToggle();
    };
}

//
// =========================================================
//  Main Menu Toggles
// =========================================================
//

// Shows the ban warning popup
function drawBanWarningButton() {
    const rect = createRect(1000.0, 10.0, controlWidth / 2, controlHeight);
    const label = Il2Cpp.string("Ban Msg Warning");

    if (GUIClass.method<boolean>("Button", 2).invoke(rect, label)) {
        BannerMessage(
            "Infinity is banned! Point ban: +08    Android: Unlimited stats      IOS: 250 stats (each)"
        );
    }
}

// Toggles the Solo Menu
function drawSoloMenuToggle() {
    const rect = createRect(leftSoloMenu, topAnchor, controlWidth, controlHeight);
    showSoloMenu = GUIClass
        .method<boolean>("Toggle", 3)
        .invoke(rect, showSoloMenu, Il2Cpp.string("  My Menu"));

    if (showSoloMenu) {
        showControlMenu = false;
        showOthersMenu = false;
        drawSoloMenu();
    }
}

// Toggles the Solo Menu
function drawControlMenuToggle() {
    const rect = createRect(leftSoloMenu, topAnchor2, controlWidth, controlHeight);
    showControlMenu = GUIClass
        .method<boolean>("Toggle", 3)
        .invoke(rect, showControlMenu, Il2Cpp.string("  Control Menu"));

    if (showControlMenu) {
        showSoloMenu = false;
        showOthersMenu = false;
        drawControlMenu();
    }
}

// Toggles the Others Menu
function drawOthersMenuToggle() {
    const rect = createRect(leftOthersMenu, topAnchor, controlWidth, controlHeight);
    showOthersMenu = GUIClass
        .method<boolean>("Toggle", 3)
        .invoke(rect, showOthersMenu, Il2Cpp.string("  Others Menu"));

    if (showOthersMenu) {
        showSoloMenu = false;
        showControlMenu = false;
        drawOthersMenu();
    }

}

//
// =========================================================
//  Solo Menu (My Menu)
// =========================================================
//

// Draws the Solo Menu controls
function drawSoloMenu() {

    // Body Size
    const bodyLabelY = topAnchor + spacing;
    const bodySliderY = bodyLabelY + spacing * 0.5;

    drawLabel(
        leftSoloMenu,
        bodyLabelY,
        controlWidth,
        controlHeight + 20,
        `Body Size: ${mod_BodySize.toFixed(2)}`
    );

    mod_BodySize = drawSlider(
        leftSoloMenu,
        bodySliderY,
        controlWidth * 2,
        controlHeight,
        mod_BodySize,
        -20,
        2.3
    );

    // Speed
    const speedLabelY = bodySliderY + spacing;
    const speedSliderY = speedLabelY + spacing * 0.5;

    drawLabel(
        leftSoloMenu,
        speedLabelY,
        controlWidth,
        controlHeight + 20,
        `Speed: ${mod_Speed.toFixed(2)}`
    );

    mod_Speed = drawSlider(
        leftSoloMenu,
        speedSliderY,
        controlWidth * 2,
        controlHeight,
        mod_Speed,
        10,
        200
    );

    // Gravity
    const gravityToggleY = speedSliderY + spacing;
    gravityEnabled = drawToggle(
        leftSoloMenu,
        gravityToggleY,
        controlWidth,
        controlHeight,
        gravityEnabled,
        "  Gravity"
    );
    mod_Gravity = gravityEnabled ? 20 : 0;

    // Lightning
    const lightningToggleY = gravityToggleY + spacing;
    mod_LightningOn = drawToggle(
        leftSoloMenu,
        lightningToggleY,
        controlWidth,
        controlHeight,
        mod_LightningOn,
        "  Lightning"
    );

    // Jumping
    const jumpingToggleY = lightningToggleY + spacing;
    mod_JumpingOn = drawToggle(
        leftSoloMenu,
        jumpingToggleY,
        controlWidth,
        controlHeight,
        mod_JumpingOn,
        "  Jumping"
    );

    // Banner Chat
    const bannerChatToggleY = jumpingToggleY + spacing;
    mod_BannerChatOn = drawToggle(
        leftSoloMenu,
        bannerChatToggleY,
        controlWidth,
        controlHeight,
        mod_BannerChatOn,
        "  Banner Chat"
    );

    // Clone selection
    const cloneLabelY = bannerChatToggleY + spacing * 1.25;
    const cloneSliderY = cloneLabelY + spacing * 0.75;

    drawLabel(
        leftSoloMenu,
        cloneLabelY,
        controlWidth * 2,
        controlHeight + 20,
        `Clone Type: ${Pet.getCloneName(selectedClone)}`
    );

    selectedClone = Math.round(
        drawSlider(
            leftSoloMenu,
            cloneSliderY,
            controlWidth * 2,
            controlHeight,
            selectedClone,
            0,
            Pet.Clones.Size - 1
        )
    );

    const cloneButtonY = cloneSliderY + spacing * 0.5;
    if (
        drawButton(
            leftSoloMenu,
            cloneButtonY,
            controlWidth,
            controlHeight,
            "Clone"
        )
    ) {
        Pet.spawnPet(Pet.getCloneName(selectedClone), 1, true);
    }

    const cloneEnableButtonY = cloneButtonY + spacing;
    if (
        drawButton(
            leftSoloMenu,
            cloneEnableButtonY,
            controlWidth,
            controlHeight,
            `${Pet.isEnabled ? "Disable" : "Enable"}`
        )
    ) {
        Pet.cloneControl();
    }

    // Theme selection
    const themeLabelY = cloneEnableButtonY + spacing * 1.25;
    const themeSliderY = themeLabelY + spacing * 0.75;

    drawLabel(
        leftSoloMenu,
        themeLabelY,
        controlWidth * 2,
        controlHeight + 20,
        `Theme: ${ThemeSelector.textEnum(selectedTheme)}`
    );

    selectedTheme = Math.round(
        drawSlider(
            leftSoloMenu,
            themeSliderY,
            controlWidth * 2,
            controlHeight,
            selectedTheme,
            0,
            ThemeSelector.Theme.Size - 1
        )
    );

    const themeButtonY = themeSliderY + spacing * 0.5;
    if (
        drawButton(
            leftSoloMenu,
            themeButtonY,
            controlWidth,
            controlHeight,
            "Set Theme"
        )
    ) {
        ThemeSelector.setOverallTheme(selectedTheme);
    }
}

//
// =========================================================
//  Control Menu (Control Menu)
// =========================================================
//

// Draws the Control Menu controls
function drawControlMenu() {
    // Control animal selection
    const controlSliderY = topAnchor2 + spacing;
    const controlWeakAttackY = controlSliderY + spacing * .75;
    let controlLabelY = controlSliderY + spacing * .75;

    selectedControlAnimal = Math.round(
        drawSlider(
            leftSoloMenu,
            controlSliderY,
            controlWidth * 3,
            controlHeight,
            selectedControlAnimal,
            AnimalControl.Animal.None,
            AnimalControl.Animal.Size - 1
        )
    );

    if(selectedControlAnimal == AnimalControl.Animal.WeakAnimals){
        controlLabelY = controlWeakAttackY + spacing * .75;
        selectedWeakAnimal = Math.round(
            drawSlider(
                leftSoloMenu,
                controlWeakAttackY,
                controlWidth * 3,
                controlHeight,
                selectedWeakAnimal,
                0,
                Pet.WeakAnimals.Size - 1
            )
        );
    }
    if( selectedControlAnimal == AnimalControl.Animal.AttackAnimals){
        controlLabelY = controlWeakAttackY + spacing * .75;
        selectedAttackAnimal = Math.round(
            drawSlider(
                leftSoloMenu,
                controlWeakAttackY,
                controlWidth * 3,
                controlHeight,
                selectedAttackAnimal,
                0,
                Pet.AttackAnimals.Size - 1
            )
        );
    }
    if( selectedControlAnimal == AnimalControl.Animal.Monster_Insect){
        controlLabelY = controlWeakAttackY + spacing * .75;
        selectedMIAnimal = Math.round(
            drawSlider(
                leftSoloMenu,
                controlWeakAttackY,
                controlWidth * 3,
                controlHeight,
                selectedMIAnimal,
                0,
                Pet.MIAnimals.Size - 1
            )
        );
    }
    if( selectedControlAnimal == AnimalControl.Animal.Xenokarce){
        controlLabelY = controlWeakAttackY + spacing * .75;
        selectedXenoAnimal = Math.round(
            drawSlider(
                leftSoloMenu,
                controlWeakAttackY,
                controlWidth * 3,
                controlHeight,
                selectedXenoAnimal,
                0,
                Pet.XenoAnimals.Size - 1
            )
        );
    }
    if( selectedControlAnimal == AnimalControl.Animal.Demon){
        controlLabelY = controlWeakAttackY + spacing * .75;
        selectedDemonAnimal = Math.round(
            drawSlider(
                leftSoloMenu,
                controlWeakAttackY,
                controlWidth * 3,
                controlHeight,
                selectedDemonAnimal,
                0,
                Pet.DemonAnimals.Size - 1
            )
        );
    }

    drawLabel(
        leftSoloMenu,
        controlLabelY,
        controlWidth * 3,
        controlHeight + 20,
        `${AnimalControl.getControlAnimalName(selectedControlAnimal)} ${specificAnimalName()}`
    );

    
    let controlButtonY = controlLabelY + spacing * 0.5;

    if (
        drawButton(
            leftSoloMenu,
            controlButtonY,
            controlWidth,
            controlHeight,
            "Use"
        )
    ) {
        AnimalControl.resetAnimal()
        AnimalControl.setControlAnimal(selectedControlAnimal);
        
        const layer = ((wolf.method("get_gameObject").invoke() as Il2Cpp.Object).method("get_layer").invoke() as number)
        Physics.method("IgnoreLayerCollision", 3).invoke(layer, LayerMask.method("NameToLayer").invoke(Il2Cpp.string("Animal")) as number, true);
        mod_BodySize = 0.0;
    
        switch(selectedControlAnimal){
            case AnimalControl.Animal.WeakAnimals:
                Pet.spawnPet(Pet.getWAName(selectedWeakAnimal), 1);
                break;
            case AnimalControl.Animal.AttackAnimals:
                Pet.spawnPet(Pet.getAAName(selectedAttackAnimal), 1);
                break;
            case AnimalControl.Animal.BlackTiger:
                Pet.spawnPet(Pet.getSpawnName(Pet.Spawns.Tiger_Boss), 1);
                break;
            case AnimalControl.Animal.SnowGuardian:
                Pet.spawnPet(Pet.getSpawnName(Pet.Spawns.Snow_Boss), 1);
                break;
            case AnimalControl.Animal.Monster_Insect:
                Pet.spawnPet(Pet.getMIName(selectedMIAnimal), 1);
                break;
            case AnimalControl.Animal.Xenokarce:
                Pet.spawnPet(Pet.getXenoName(selectedXenoAnimal), 1);
                break;
            case AnimalControl.Animal.Demon:
                Pet.spawnPet(Pet.getDemonName(selectedDemonAnimal), 1);
                break;
            default:  
                Physics.method("IgnoreLayerCollision", 3).invoke(layer, LayerMask.method("NameToLayer").invoke(Il2Cpp.string("Animal")) as number, false);
                mod_BodySize = 1.0;
        }
    }
}

//
// =========================================================
//  Others Menu
// =========================================================
//

// Draws the Others Menu controls
function drawOthersMenu() {

    // Points
    const pointsLabelY = topAnchor + spacing;
    const pointsSliderY = pointsLabelY + spacing * 0.5;

    drawLabel(
        leftOthersMenu,
        pointsLabelY,
        controlWidth,
        controlHeight + 20,
        `Points: ${mod_Points}`
    );

    const pointsRaw = drawSlider(
        leftOthersMenu,
        pointsSliderY,
        controlWidth * 2,
        controlHeight,
        mod_Points,
        0,
        99999
    );
    mod_Points = parseFloat(pointsRaw.toFixed(2));

    // Exp
    const expLabelY = pointsSliderY + spacing;
    const expSliderY = expLabelY + spacing * 0.5;

    drawLabel(
        leftOthersMenu,
        expLabelY,
        controlWidth,
        controlHeight + 20,
        `Exp: ${mod_Exp}`
    );

    const expRaw = drawSlider(
        leftOthersMenu,
        expSliderY,
        controlWidth * 2,
        controlHeight,
        mod_Exp,
        0,
        999999
    );
    mod_Exp = parseFloat(expRaw.toFixed(2));

    // Multiple
    const multLabelY = expSliderY + spacing;
    const multSliderY = multLabelY + spacing * 0.5;

    const pointsTotal = mod_Multiple * mod_Points;
    const expTotal = mod_Multiple * mod_Exp;

    const pointsLabel =
        pointsTotal > 10000000
            ? pointsTotal.toExponential(2)
            : pointsTotal.toFixed(2);

    const expLabel =
        expTotal > 10000000
            ? expTotal.toExponential(2)
            : expTotal.toFixed(2);

    drawLabel(
        leftOthersMenu,
        multLabelY,
        controlWidth * 3,
        controlHeight + 20,
        `Mult: ${mod_Multiple} Points: ${pointsLabel} Exp: ${expLabel}`
    );

    const multRaw = drawSlider(
        leftOthersMenu,
        multSliderY,
        controlWidth * 2,
        controlHeight,
        mod_Multiple,
        0,
        4000
    );
    mod_Multiple = parseFloat(multRaw.toFixed(0));

    // Everyone Pos
    const everyoneToggleY = multSliderY + spacing * 1.2;
    mod_BitePosEveryone = drawToggle(
        leftOthersMenu,
        everyoneToggleY,
        controlWidth,
        controlHeight,
        mod_BitePosEveryone,
        "  Everyone Pos"
    );

    // Transform, Friends, Fire, etc. 
    const FeaturesToggleY = multSliderY + spacing * 1.2;
    mod_Features = drawToggle(
        leftOthersMenu + controlWidth,
        FeaturesToggleY,
        controlWidth,
        controlHeight,
        mod_Features,
        "  Give Features"
    );

    // Pet spawn selection
    const spawnLabelY = everyoneToggleY + spacing * 1.25;
    const spawnSliderY = spawnLabelY + spacing * 0.75;

    drawLabel(
        leftOthersMenu,
        spawnLabelY,
        controlWidth * 2,
        controlHeight + 20,
        `Pet: ${Pet.getSpawnName(selectedSpawn)}`
    );

    selectedSpawn = Math.round(
        drawSlider(
            leftOthersMenu,
            spawnSliderY,
            controlWidth * 2,
            controlHeight,
            selectedSpawn,
            0,
            Pet.Spawns.Size - 1
        )
    );

    const spawnButtonY = spawnSliderY + spacing * 0.7;
    if (
        drawButton(
            leftOthersMenu,
            spawnButtonY,
            controlWidth,
            controlHeight,
            "Spawn"
        )
    ) {
        Pet.spawnPet(Pet.getSpawnName(selectedSpawn), 1);
    }

    // Number of natural spawns
    const numNSpawnsLabelY = spawnButtonY + spacing * 1.25;
    const numNSpawnsSliderY = numNSpawnsLabelY + spacing * 0.75;

    drawLabel(
        leftOthersMenu,
        numNSpawnsLabelY,
        controlWidth * 2,
        controlHeight + 20,
        `# Spawns: ${mod_numSpawns}`
    );

    mod_numSpawns = Math.round(
        drawSlider(
            leftOthersMenu,
            numNSpawnsSliderY,
            controlWidth * 2,
            controlHeight,
            mod_numSpawns,
            0,
            30
        )
    );

    // Crash server once
    const playerLabelY = numNSpawnsSliderY + spacing * .75;
    const playerSliderY = playerLabelY + spacing * 0.75;
    const players = PhotonNetworkClass.method("get_otherPlayers").invoke() as Il2Cpp.Array;

    drawLabel(
        leftOthersMenu,
        playerLabelY,
        controlWidth * 2,
        controlHeight + 20,
        `Player Name: ${(players.length > 0 && selectedPlayer <= players.length -1) ? convertHexToUnityRich((players.get(selectedPlayer) as Il2Cpp.String).toString()).replaceAll('\'', ""): "Not Loaded"}`
    );


    selectedPlayer = Math.round(
        drawSlider(
            leftOthersMenu,
            playerSliderY,
            controlWidth * 2,
            controlHeight,
            selectedPlayer,
            0,
            players.length - 1
        )
    );

    const playerButtonY = playerSliderY + spacing * 1.2;
    if (
        drawButton(
            leftOthersMenu,
            playerButtonY,
            controlWidth,
            controlHeight,
            "LevelReload"
        )
    ) {
        // if(players.length > 0 && selectedPlayer <= players.length - 1){
        //     const player = players.get(selectedPlayer) as Il2Cpp.Object;
        //     const playerID = player.method("get_ID").invoke() as number;
        //     const playerView = networking_peer.method("GetPhotonView").invoke(playerID) as Il2Cpp.Object;
        //     //PhotonNetworkClass.method("Destroy").overload("PhotonView").invoke(playerView);
        //     // networking_peer.method("SendDestroyOfPlayer").invoke(playerID);
        //     console.log(player);
        // }
        
        networking_peer.method("SendDestroyOfAll").invoke()
        // let i = 0;
        // do{
        //     networking_peer.method("SendLevelReloadEvent").invoke();
        //     i++;
        // }while(i < 3)
        //Pet.spawnPet(Pet.getCloneName(selectedClone), 1);
    }
}


function hookGUILayout(){
    const GUILayout = MonoBehaviour.method("set_useGUILayout");
    GUILayout.implementation = function(value){
        this.method("set_useGUILayout").invoke(true);
    }
}
