const EthiopianFlag = ({ className = "h-4 w-6" }) => (
  <svg
    aria-label="Ethiopia"
    className={`${className} shrink-0 rounded-[3px] ring-1 ring-black/10`}
    role="img"
    viewBox="0 0 30 20"
  >
    <rect fill="#DA121A" height="20" width="30" />
    <rect fill="#FCDD09" height="13.34" width="30" />
    <rect fill="#078930" height="6.67" width="30" />
    <circle cx="15" cy="10" fill="#0F47AF" r="4.4" />
    <polygon
      fill="#FCDD09"
      points="15,6.7 15.76,8.95 18.14,8.98 16.24,10.4 16.94,12.67 15,11.3 13.06,12.67 13.76,10.4 11.86,8.98 14.24,8.95"
    />
  </svg>
);

export default EthiopianFlag;
