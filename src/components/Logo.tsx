import headerLogo from "../assets/Icon/Header.webp";
import footerLogo from "../assets/Icon/Logo-white.webp"; // colour mark, white wordmark: footer
import darkLogo from "../assets/Icon/Logo.webp"; // colour mark, black wordmark: navbar

type LogoProps = {
  className?: string;
  variant?: "header" | "footer" | "dark";
};

export default function Logo({ className = "", variant = "header" }: LogoProps) {
  // Use footerLogo for the footer, and headerLogo for the header
  const src = variant === "dark" ? darkLogo : variant === "footer" ? footerLogo : headerLogo;
  
  // Increase the base size for the footer variant, and also make the header larger
  const baseSize = variant !== "header" ? "h-16 sm:h-20" : "h-12 sm:h-16 lg:h-20";

  return (
    <img 
      src={src} 
      alt="Techtitude Labs Logo" 
      className={`${baseSize} w-auto max-w-full object-contain ${className}`}
    />
  );
}