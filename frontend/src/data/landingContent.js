import {
  Users,
  BadgePercent,
  Headset,
  ShieldCheck,
  LayoutDashboard,
  CalendarCheck,
  Phone,
  Mail as MailIcon,
  MapPin,
} from "lucide-react";

export const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];

export const WHY_US = [
  { icon: Users, title: "Professional Team", description: "Experienced planners and coordinators dedicated to making your event flawless." },
  { icon: BadgePercent, title: "Affordable Pricing", description: "Transparent packages and flexible budgets that fit every need." },
  { icon: Headset, title: "24/7 Support", description: "Round-the-clock assistance whenever you need it, before and during your event." },
  { icon: ShieldCheck, title: "Secure Platform", description: "Your personal data and payments are protected with enterprise-grade security." },
  { icon: LayoutDashboard, title: "Modern Dashboard", description: "Track guests, budgets, and timelines in real time from a beautiful dashboard." },
  { icon: CalendarCheck, title: "Easy Booking", description: "Book venues and vendors online in minutes with instant confirmation." },
];

export const CONTACT_INFO = [
  { icon: Phone, label: "Phone", value: "+977 9800000000", href: "tel:+9779800000000" },
  { icon: MailIcon, label: "Email", value: "hello@wedplanpro.com", href: "mailto:hello@wedplanpro.com" },
  { icon: MapPin, label: "Address", value: "Durbar Marg, Kathmandu, Nepal", href: undefined },
];

export const FOOTER_LINKS = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", href: "#home" },
      { label: "About", href: "#about" },
      { label: "Services", href: "#services" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Wedding Planning", href: "#services" },
      { label: "Corporate Events", href: "#services" },
      { label: "Decoration", href: "#services" },
      { label: "Venue Booking", href: "#services" },
    ],
  },
];

export const SOCIAL_ICONS = [
  { label: "Facebook", href: "https://facebook.com/wedplanpro" },
  { label: "Instagram", href: "https://instagram.com/wedplanpro" },
  { label: "Twitter", href: "https://twitter.com/wedplanpro" },
  { label: "LinkedIn", href: "https://linkedin.com/company/wedplanpro" },
];
