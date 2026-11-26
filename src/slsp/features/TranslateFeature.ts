// SPDX-License-Identifier: GPL-3.0-or-later

import * as util from "../../util/Util";
import { Uri } from "vscode";
import { ClientCapabilities, Disposable, DocumentSelector, FeatureState, ServerCapabilities, StaticFeature } from "vscode-languageclient";
import { TranslateClientCapabilities, TranslateParams, TranslateRequest, TranslateServerCapabilities } from "../protocol/Translate";
import { SpecificationLanguageClient } from "../SpecificationLanguageClient";
import { TranslateProvider, TranslateProviderManager } from "../views/translate/TranslateProviderManager";

export default class TranslateFeature implements StaticFeature {
    private _disposables: Disposable[] = [];
    private _selector: DocumentSelector;
    // private _supportWorkDone: boolean = false;

    constructor(private _client: SpecificationLanguageClient) {}

    fillClientCapabilities(capabilities: ClientCapabilities): void {
        capabilities.experimental = capabilities.experimental || {};
        let translateCapabilities = capabilities as TranslateClientCapabilities;
        translateCapabilities.experimental.translateProvider = true;
    }

    initialize(capabilities: ServerCapabilities, documentSelector: DocumentSelector | undefined): void {
        const translateCapabilities = (capabilities as TranslateServerCapabilities).experimental?.translateProvider;
        this._selector = documentSelector;

        // Not supported
        if (!translateCapabilities || typeof translateCapabilities == "boolean") return;

        for (const languageInfo of translateCapabilities.languages ?? []) {
            const language = languageInfo.name;
            const provider: TranslateProvider = {
                doTranslation: (saveUri: Uri, rootUri?: Uri, options?: any) => this.provideTranslation(language, saveUri, rootUri, options),
            };
            this._disposables.push(
                TranslateProviderManager.registerTranslateProvider(this._selector, provider, language, languageInfo.description),
            );
        }
    }

    getState(): FeatureState {
        return { kind: "static" };
    }

    dispose(): void {
        while (this._disposables.length) this._disposables.pop().dispose();
    }

    private provideTranslation(language: string, saveUri: Uri, rootUri?: Uri, options?: any): Thenable<Uri> {
        return new Promise((resolve, reject) => {
            // Abort if not for this client
            if (!util.match(this._selector, rootUri)) return reject();

            // Setup message parameters
            let params: TranslateParams = {
                languageId: language,
                saveUri: this._client.code2ProtocolConverter.asUri(saveUri),
                uri: this._client.code2ProtocolConverter.asUri(rootUri),
                options: options,
            };

            this._client.sendRequest(TranslateRequest.type, params).then(
                (response) => resolve(this._client.protocol2CodeConverter.asUri(response.uri)),
                (e) => reject(`Translation failed with error: ${e}`),
            );
        });
    }
}
