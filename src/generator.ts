import { faker } from "@faker-js/faker";
import {FieldShape} from "./parser";
import { array } from "node:stream/iter";

export function generateValue(shape: FieldShape, fieldName = ""): any {
    const name = fieldName.toLowerCase();

    switch (shape.kind) {
        case "string":
            return smartString(name);

        case  "number":
            return smartNumber(name);

        case "boolean":
            return faker.datatype.boolean();

        case "date":
            return faker.date.recent().toISOString();

        case "literal":
            return shape.value;
        
        case "enum":
            return faker.helpers.arrayElement(shape.values);
        
        case "array": {
            const count = faker.number.int({ min: 1, max: 5});
            return Array.from({ length: count }, () => generateValue(shape.of, fieldName));
        }

        case"object":{
            const obj: Record<string, any> = {};
            for (const [key, fieldShape] of Object.entries(shape.fields)) {
                obj[key] = generateValue(fieldShape, key);
            }
            return obj;
        }

        case "union":
            return generateValue(faker.helpers.arrayElement(shape.options), fieldName);
        

        case "unknown":
        default:
            return null;
    }
}

function smartString(fieldName: string): string {
    if (/email/.test(fieldName)) return faker.internet.email();
    if (/^(first)?name$/.test(fieldName)) return faker.person.firstName();
    if (/last?name/.test(fieldName)) return faker.person.lastName();
    if (/^name$/.test(fieldName)) return faker.person.fullName();
    if (/phone/.test(fieldName)) return faker.phone.number();
    if (/avatar|photo|image|picture/.test(fieldName)) return faker.image.avatar();
    if (/url|link|website/.test(fieldName)) return faker.internet.url();
    if (/address/.test(fieldName)) return faker.location.streetAddress();
    if (/city/.test(fieldName)) return faker.location.city();
    if (/country/.test(fieldName)) return faker.location.country();
    if (/company/.test(fieldName)) return faker.company.name();
    if (/title/.test(fieldName)) return faker.lorem.sentence(4);
    if (/description|bio|summary/.test(fieldName)) return faker.lorem.paragraph();
    if (/^id$|.*id$/.test(fieldName)) return faker.string.uuid();
    if (/color/.test(fieldName)) return faker.color.human();
    if (/username/.test(fieldName)) return faker.internet.username();
    if (/password/.test(fieldName)) return faker.internet.password();
    return faker.lorem.words(3);
}

function smartNumber(fieldName: string): number {
  if (/age/.test(fieldName)) return faker.number.int({ min: 18, max: 80 });
  if (/price|cost|amount/.test(fieldName)) return faker.number.float({ min: 1, max: 1000, fractionDigits: 2 });
  if (/rating|score/.test(fieldName)) return faker.number.float({ min: 1, max: 5, fractionDigits: 1 });
  if (/year/.test(fieldName)) return faker.number.int({ min: 2000, max: 2026 });
  if (/count|quantity|total/.test(fieldName)) return faker.number.int({ min: 0, max: 100 });
  
  return faker.number.int({min: 1, max:1000});
}

export function generateMany(shape: FieldShape, count: number): any[] {
    return Array.from({length:count}, () => generateValue(shape));
}