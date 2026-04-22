import "frida-il2cpp-bridge";
import * as Name from "./color_names";
import * as Grade from "./color_grade_animate";
import * as TxtGrad from "./text_gradient";

// ---------------------------------------------------------
// Theme Enum
// ---------------------------------------------------------

export enum Theme {
    WolfEyes,
    JellyFish,
    NorthernLights,
    Valentines,
    Size
}

// ---------------------------------------------------------
// Apply Overall Theme
// ---------------------------------------------------------

export function setOverallTheme(index: number) {
    switch (index) {

        // Pastel Name + WolfEyes Grade + Pastel Text Gradient
        case 0:
            Name.setTheme(Name.Theme.NoName);
            Grade.setTheme(Grade.Theme.None);
            TxtGrad.setTheme(TxtGrad.Theme.NoName);
            break;

        // Pastel Name + Pastel Grade + Pastel Text Gradient
        case 1:
            Name.setTheme(Name.Theme.Pastel);
            Grade.setTheme(Grade.Theme.JellyFish);
            TxtGrad.setTheme(TxtGrad.Theme.Pastel);
            break;

        // Steal Name + No Grade + Normal Text Gradient
        case 2:
            Name.setTheme(Name.Theme.NorthernLights);
            Grade.setTheme(Grade.Theme.NorthernLights);
            TxtGrad.setTheme(TxtGrad.Theme.NorthernLights);
            break;
        case 3:
            Name.setTheme(Name.Theme.Valentines);
            Grade.setTheme(Grade.Theme.None);
            TxtGrad.setTheme(TxtGrad.Theme.Valentines);
    }
}

// ---------------------------------------------------------
// UI Text Enum
// ---------------------------------------------------------

export function textEnum(index: number): Il2Cpp.String {
    switch (index) {
        case 0:
            return Il2Cpp.string("Wolf Eyes");
        case 1:
            return Il2Cpp.string("Jelly Fish");
        case 2:
            return Il2Cpp.string("Northern Lights");
        case 3:
            return Il2Cpp.string("Valentines");
    }
    return Il2Cpp.string("unavailable");
}