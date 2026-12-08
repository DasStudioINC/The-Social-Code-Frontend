type Style = {
    height?: string;
    margin?: string;
    color?: string;
}

function Seperator({
    height = "1px",
    margin = "1pc",
    color = "white"
}: Style) {
    return (
        <div style={{
            background: color,
            minWidth: "10px",
            minHeight: height,
            margin: margin
        }}/>
    )
}

export default Seperator;