
// wokwi reference
export interface Diagram {
    parts: Part[];
    connections: Connection[];
}

export interface Part<T extends keyof TypeMap = keyof TypeMap> {
    id: number;
    // type of parts ex. led, arduino
    type: T;
    // diagram coordinates
    left: number;
    top: number;
    // array of pin names depends on the type
    attrs: TypeMap[T];
    // optional rotate degree
    rotate: number;
}

export interface Connection {
    // source pin name
    sourceId: number;
    sourcePin: string;
    // target pin name
    targetId: number;
    targetPin: string;
    // color to display
    color: string;
}

// fixed array of pin names for basic parts
// but can also choose custom
export const TypeMap = {
    // resistor capacitor
    // parts folder function iterate thru all partrs from ex. default.json
    // add symbol map for each components
    custom: {
        name: "",
        pins: [],
    },

    led: {
        color: "",
        pins: ["cathode", "anode"],
    },

    resistor: {
        resistance: 0,
        pins: ["cathode", "anode"],
    },
}

export type Map = typeof TypeMap
export type PartType = keyof Map