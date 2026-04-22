import "frida-il2cpp-bridge";
import { randomIntGenerator } from "./index";
import { name } from "./color_names";
import * as Grade from "./color_grade_animate";
import { selectedControlAnimal } from "./mod_menu";
import * as AnimalControl from "./control_animals";

// ---------------------------------------------------------
// Assemblies & Class References
// ---------------------------------------------------------

const AssemblyCSharp = Il2Cpp.domain.assembly("Assembly-CSharp");
const UnityCore      = Il2Cpp.domain.assembly("UnityEngine.CoreModule");
const Vector3        = UnityCore.image.class("UnityEngine.Vector3");

const HUDCheckClass = AssemblyCSharp.image.class("HUDText_Parent_Check");
const HUDText = AssemblyCSharp.image.class("HUDText");
export const ChatParticipant = AssemblyCSharp.image.class("ChatParticipant");

// ---------------------------------------------------------
// State
// ---------------------------------------------------------

let isStart: boolean = false;

// ---------------------------------------------------------
// Entry Point
// ---------------------------------------------------------

export function run() {
    hookStart();
    // hookUpdate();
    hookSetHUDText();
    hookSetHUDGrade();
    hookGradeCheck();
}

// ---------------------------------------------------------
// Hook: Start()
// ---------------------------------------------------------

function hookStart() {
    const start = ChatParticipant.method("Start");

    start.implementation = function () {
        this.method<void>("Start").invoke();
        isStart = true;

        // Default grade
        this.method<void>("Set_hudText_Grade").invoke(Il2Cpp.string("Lv11"));
    };
}

// ---------------------------------------------------------
// Hook: Update()
// ---------------------------------------------------------

function hookUpdate() {
    const update = HUDText.method("Update");

    update.implementation = function () {
        // run original 
        this.method("Update").invoke();
        // If there is an animal being controlled, overwrite the hud positioning
        // if(selectedControlAnimal != AnimalControl.Animal.None){
            let posYFactor= 10;
            // switch cases based on animal ctrled

            const listObj = this.field("mList").value as Il2Cpp.Object;
            const list = listObj.method("ToArray").invoke() as Il2Cpp.Array;
            for(const entry of list){
                const label = (entry as Il2Cpp.Object).field("label").value as Il2Cpp.Object;
                const ctransform = label.method("get_cachedTransform").invoke() as Il2Cpp.Object;
                const pos = ctransform.method("get_localPosition").invoke() as Il2Cpp.Object;
                
                // Build Vector3 param
                const vec = Vector3.alloc().unbox();
                vec.field("x").value = pos.field("x").value as number;
                vec.field("y").value = (pos.field("y").value as number) + posYFactor;
                vec.field("z").value = pos.field("z").value as number;

                ctransform.method("set_localPosition").invoke(vec);
            }
        // }
    };
}

// ---------------------------------------------------------
// Hook: Set_hudText_ADD()
// ---------------------------------------------------------

function hookSetHUDText() {
    const Set_hudText_ADD = ChatParticipant.method("Set_hudText_ADD");

    // Keep signature exactly as original (this, _ID)
    Set_hudText_ADD.implementation = function (this, _ID) {
        const mText = this.field("mText").value as Il2Cpp.Object;

        const ColorClass = UnityCore.image.class("UnityEngine.Color");
        const color = ColorClass.new().unbox();

        color.field("r").value = 1.0;
        color.field("g").value = 1.0;
        color.field("b").value = 1.0;
        color.field("a").value = 1.0;


        //Temp name change
        const displayName = "";//_ID.toString().replaceAll('"', "");

        mText.method<void>("Add").invoke(
            Il2Cpp.string(`${displayName}`),
            color,
            86400
        );
    };
}


// ---------------------------------------------------------
// Hook: Set_hudText_Grade()
// ---------------------------------------------------------

function hookSetHUDGrade() {
    const Set_hudText_Grade = ChatParticipant.method("Set_hudText_Grade");

    Set_hudText_Grade.implementation = function (this, _Grade) {
        const gradeText = Grade.grade().toString().replaceAll('"', "");
        this.method<void>("Set_hudText_Grade").invoke(Il2Cpp.string(gradeText));
    };
}

// ---------------------------------------------------------
// Hook: HUDText_Parent_Check.IsValidString()
// ---------------------------------------------------------

function hookGradeCheck() {
    HUDCheckClass.method<boolean>("IsValidString").implementation = function (
        input
    ) {
        return true;
    };
}