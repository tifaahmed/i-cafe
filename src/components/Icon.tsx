const paths: Record<string, React.ReactNode> = {
  truck: <><path d="M3 5h11v12H3zM14 9h4l3 4v4h-7M4 17h1M19 17h2" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  shield: <path d="M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7zM8 12l3 3 5-6" />,
  cup: <path d="M3 8h13v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM16 9h2a3 3 0 0 1 0 6h-2M6 3v2M10 2v3M14 3v2" />,
  payment: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></>,
};
export default function Icon({ name }: { name: string }) {
  if (name === "bean")
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="ic-bean-photo" src="/images/shop/icafe-roast-medium.png" alt="" width={34} height={34} loading="lazy" />;
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
