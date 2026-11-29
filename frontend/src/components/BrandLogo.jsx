function BrandLogo({ size = 32, className = "" }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={className}
        >
            {/* Outer architectural badge */}
            <rect
                x="1"
                y="1"
                width="30"
                height="30"
                rx="8"
                fill="#11141C"
                stroke="#EEF0F5"
                strokeOpacity="0.14"
                strokeWidth="1"
            />
            {/* Back target benchmark sheet */}
            <rect
                x="11.5"
                y="6.5"
                width="13"
                height="16"
                rx="2.5"
                fill="#161C2B"
                stroke="#4F8BFF"
                strokeWidth="1.4"
            />
            {/* Front resume sheet */}
            <rect
                x="7.5"
                y="9.5"
                width="13"
                height="16"
                rx="2.5"
                fill="#0B0D14"
                stroke="#EEF0F5"
                strokeWidth="1.4"
            />
            {/* Alignment lines */}
            <path
                d="M10.5 14H17.5M10.5 17.5H15.5"
                stroke="#EEF0F5"
                strokeOpacity="0.85"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
            {/* Match precision bar */}
            <path
                d="M10.5 21H17.5"
                stroke="#4F8BFF"
                strokeWidth="1.6"
                strokeLinecap="round"
            />
        </svg>
    );
}

export default BrandLogo;
