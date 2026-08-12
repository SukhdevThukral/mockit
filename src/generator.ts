import { faker } from "@faker-js/faker";
import {FieldShape} from "./parser";

export function generateValue(shape: FieldShape, fieldName = ""): any {
    const name = fieldName.toLowerCase();

    switch (shape.kind) {
        case "string":
            return smartString(name);

        case 
    }
}

function smartString(fieldName: string): string {
    if (/email/.test(fieldName)) return faker.internet.email();
    // if (/^(first)?name$/.test(fieldName)) return faker.internet.person.firstName (probably gonna be dispalyname)
}