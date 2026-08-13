import ts from "typescript";
import path from "path";

export type FieldShape = 
| {kind: "string"}
| {kind: "number"}
| {kind: "boolean"}
| {kind: "date"}
| {kind: "literal"; value: string | number | boolean}
| {kind: "enum"; values: (string | number)[]}
| {kind: "array"; of: FieldShape}
| {kind: "object"; fields: Record<string, FieldShape>}
| {kind: "union"; options: FieldShape[]}
| {kind : "unknown"};

export interface ParsedType {
    name: string;
    shape: FieldShape;
}

export function parseTypeFile(filePath: string): ParsedType[]{
    const absPath = path.resolve(filePath);
    const program = ts.createProgram([absPath], {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
    });
    const checker = program.getTypeChecker();
    const sourceFile = program.getSourceFile(absPath);

    if (!sourceFile) throw new Error(`Could not read source file: ${filePath}`);

    const results: ParsedType[] = [];

    ts.forEachChild(sourceFile, (node) => {
        const isExported = 
            ts.canHaveModifiers(node) && 
            ts.getModifiers(node)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
        if (!isExported) return;

        if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) {
            const type = checker.getTypeAtLocation(node);
            const shape = typeToShape(type,checker, new Set());
            results.push({ name: node.name.text, shape});
        }
    });
    if (results.length === 0){
        throw new Error(`No exported interfaces or type aliases found in ${filePath}`);
    }
    return results;
}

function typeToShape(type: ts.Type, checker: ts.TypeChecker, seen: Set<ts.Type>): FieldShape {
    if (type.flags & ts.TypeFlags.String) return{kind: "string"};
    if (type.flags & ts.TypeFlags.Number) return {kind: "number"};
    if (type.flags & ts.TypeFlags.Boolean) return { kind: "boolean" };
    if (type.isStringLiteral()) return { kind: "literal", value: type.value};
    if (type.isNumberLiteral()) return { kind: "literal", value: type.value};

    const symbolName = type.getSymbol()?.getName();
    if (symbolName === "Date") return { kind: "date" };

    if (checker.isArrayType(type)){
        const arrayType = type as ts.TypeReference;
        const elementType = checker.getTypeArguments(arrayType)[0];
        return { kind: "array", of: elementType ? typeToShape(elementType, checker, seen) : {kind:"unknown"}};
    }

    if (type.isUnion()) {
        const allLiteral = type.types.every((t) => t.isStringLiteral() || t.isNumberLiteral());
        if (allLiteral) {
            return { kind: "enum", values: type.types.map((t) => (t.isStringLiteral() || t.isNumberLiteral() ? t.value: "")) };
        }
        return { kind: "union", options: type.types.map((t) => typeToShape(t, checker, seen)) };
    }
    if (type.getProperties().length > 0){
        if(seen.has(type)) return { kind: "unknown"};
        seen.add(type);
        const fields: Record<string, FieldShape> = {};
        for (const prop of type.getProperties()) {
            const propType = checker.getTypeOfSymbolAtLocation(prop, prop.valueDeclaration!);
            fields[prop.getName()] = typeToShape(propType, checker, seen);
        }
        return { kind: "object", fields};
    }
    return { kind: "unknown"};
}