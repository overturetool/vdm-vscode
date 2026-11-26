// SPDX-License-Identifier: GPL-3.0-or-later

import { LanguageClient, LanguageClientOptions, ServerOptions } from "vscode-languageclient/node";
import { CombinantorialTestingFeature } from "./features/CombinatorialTestingFeature";
import ProofObligationGenerationFeature from "./features/ProofObligationGenerationFeature";
import TranslateFeature from "./features/TranslateFeature";
import CoverageFeature from "./features/CoverageFeature";
import FileOrderFeature from "./features/FileOrderFeature";

export class SpecificationLanguageClient extends LanguageClient {
    constructor(
        name: string,
        public readonly languageId: string,
        serverOptions: ServerOptions,
        clientOptions: LanguageClientOptions,
        forceDebug?: boolean,
    ) {
        super(name, serverOptions, clientOptions, forceDebug);
    }

    registerBuiltinFeatures() {
        super.registerBuiltinFeatures();
        this.registerFeature(new ProofObligationGenerationFeature(this));
        this.registerFeature(new CombinantorialTestingFeature(this));
        this.registerFeature(new TranslateFeature(this));
        this.registerFeature(new CoverageFeature(this));
        this.registerFeature(new FileOrderFeature());
    }
}
