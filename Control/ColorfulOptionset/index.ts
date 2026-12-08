import * as React from "react";
import { webLightTheme } from "@fluentui/react-components";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { Appearance, ColorfulOptionset as ColorfulOptionsetView, DisplayStyle } from "./ColorfulOptionset";
import { buildOptions, IconConfig, parseIconConfig, RawOption } from "./options";

export class ColorfulOptionset implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private value: number | null = null;
    private iconRaw: string | null | undefined;
    private iconConfig: IconConfig;

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void): void {
        this.notifyOutputChanged = notifyOutputChanged;
    }

    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        const p = context.parameters;
        const field = p.optionsInput;
        this.value = field.raw ?? null;

        // Re-read the Icon setting only when it changes (canvas apps can change it at run time).
        if (this.iconConfig === undefined || p.icon.raw !== this.iconRaw) {
            this.iconRaw = p.icon.raw;
            this.iconConfig = parseIconConfig(p.icon.raw);
            if (this.iconConfig.invalid) console.warn("Colorful Choice: the Icon setting isn't valid JSON, so the default icon is used.");
        }

        const meta = field.attributes as (ComponentFramework.PropertyHelper.FieldPropertyMetadata.OptionSetMetadata & { RequiredLevel?: number }) | undefined;
        const options = buildOptions(meta?.Options as RawOption[] | undefined, p.sortBy.raw === "TEXT" ? "TEXT" : "VALUE", this.iconConfig);
        // RequiredLevel 1 = system required, 2 = business required: no empty choice for those.
        const required = meta?.RequiredLevel === 1 || meta?.RequiredLevel === 2;

        return React.createElement(ColorfulOptionsetView, {
            options,
            value: this.value,
            allowEmpty: !required,
            displayStyle: (p.displayStyle.raw as DisplayStyle) === "pill" ? "pill" : "icon",
            appearance: (p.appearance.raw as Appearance) || "filled-darker",
            disabled: context.mode.isControlDisabled || field.security?.editable === false,
            masked: field.security?.readable === false,
            theme: context.fluentDesignLanguage?.tokenTheme ?? webLightTheme,
            getString: (key: string) => context.resources.getString(key),
            onChange: (v: number | null) => {
                this.value = v;
                this.notifyOutputChanged();
            },
        });
    }

    public getOutputs(): IOutputs {
        // null clears the field; the generated type only says number | undefined.
        return { optionsInput: this.value as number };
    }

    public destroy(): void {
        // Nothing to clean up: the platform unmounts the React tree.
    }
}
