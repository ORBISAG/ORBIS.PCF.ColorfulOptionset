import * as React from "react";
import { Dropdown, DropdownProps, FluentProvider, makeStyles, Option, shorthands, Theme, tokens } from "@fluentui/react-components";
import { ChoiceOption, readableTextOn } from "./options";
import { ICON_PATHS } from "./icons";

export type Appearance = NonNullable<DropdownProps["appearance"]>;
export type DisplayStyle = "icon" | "pill";

export interface ColorfulOptionsetProps {
    options: ChoiceOption[];
    value: number | null;
    /** Offer an empty choice to clear the field (not for required columns). */
    allowEmpty: boolean;
    displayStyle: DisplayStyle;
    appearance: Appearance;
    disabled: boolean;
    masked: boolean;
    theme: Theme;
    getString: (key: string) => string;
    onChange: (value: number | null) => void;
}

const EMPTY = "__empty__";

const useStyles = makeStyles({
    root: { width: "100%", backgroundColor: "transparent" },
    dropdown: { width: "100%", minWidth: "unset" },
    item: { display: "inline-flex", alignItems: "center", ...shorthands.gap(tokens.spacingHorizontalS), minWidth: 0, maxWidth: "100%" },
    icon: { fontSize: "16px", flexShrink: 0 },
    text: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
    pill: {
        ...shorthands.padding("1px", tokens.spacingHorizontalS),
        ...shorthands.borderRadius(tokens.borderRadiusCircular),
        ...shorthands.border(tokens.strokeWidthThin, "solid", tokens.colorNeutralStroke2),
        lineHeight: tokens.lineHeightBase300,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },
    muted: { color: tokens.colorNeutralForeground4 },
});

/** One option, as shown in the list and in the closed box. */
const Item: React.FC<{ option: ChoiceOption; displayStyle: DisplayStyle }> = ({ option, displayStyle }) => {
    const styles = useStyles();
    if (displayStyle === "pill") {
        const style: React.CSSProperties = option.color
            ? { backgroundColor: option.color, borderColor: option.color, color: readableTextOn(option.color) ?? tokens.colorNeutralForeground1 }
            : { backgroundColor: tokens.colorNeutralBackground3 };
        return (
            <span className={styles.item}>
                <span className={styles.pill} style={style}>{option.label}</span>
            </span>
        );
    }
    const paths = option.icon === "none" ? undefined : ICON_PATHS[option.icon] ?? ICON_PATHS.circle;
    return (
        <span className={styles.item}>
            {paths && (
                <svg className={styles.icon} viewBox="0 0 20 20" width="1em" height="1em" fill={option.color ?? tokens.colorNeutralForeground3} aria-hidden="true" focusable="false">
                    {paths.map((d, i) => <path key={i} d={d} />)}
                </svg>
            )}
            <span className={styles.text}>{option.label}</span>
        </span>
    );
};

export const ColorfulOptionset: React.FC<ColorfulOptionsetProps> = (p) => {
    const styles = useStyles();
    const selected = p.masked ? undefined : p.options.find((o) => o.value === p.value);
    const locked = p.disabled || p.masked;

    // The closed box shows the same icon/pill as the list. Text in `value` is what screen readers announce.
    const buttonContent = p.masked ? "****" : selected ? <Item key="v" option={selected} displayStyle={p.displayStyle} /> : <span key="v" className={styles.muted}>{p.getString("Placeholder")}</span>;

    return (
        <FluentProvider theme={p.theme} className={styles.root}>
            <Dropdown
                className={styles.dropdown}
                appearance={p.appearance}
                disabled={locked}
                value={p.masked ? "****" : selected?.label ?? ""}
                selectedOptions={selected ? [String(selected.value)] : []}
                button={{ children: buttonContent }}
                onOptionSelect={(_, d) => {
                    const v = d.optionValue === undefined || d.optionValue === EMPTY ? null : Number(d.optionValue);
                    if (v !== p.value) p.onChange(v);
                }}
            >
                {p.allowEmpty && (
                    <Option value={EMPTY} text={p.getString("Empty_Option")}>
                        <span className={styles.muted}>{p.getString("Empty_Option")}</span>
                    </Option>
                )}
                {p.options.map((o) => (
                    <Option key={o.value} value={String(o.value)} text={o.label}>
                        <Item option={o} displayStyle={p.displayStyle} />
                    </Option>
                ))}
            </Dropdown>
        </FluentProvider>
    );
};
