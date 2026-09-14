
import { Link } from "react-router-dom";
import {
  Instagram,
  Facebook,
  Youtube,
} from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full bg-[#F4EEE5] text-[#3F3A36]">
      <div
        className="
          w-full
          px-6
          sm:px-10
          lg:px-16
          xl:px-20
          py-14
          sm:py-16
          lg:py-20
        "
      >
        <div
          className="
            max-w-[1720px]
            mx-auto
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-4
            gap-x-12
            lg:gap-x-16
            xl:gap-x-24
            gap-y-12
          "
        >
          {/* =====================================================
              BRAND
          ===================================================== */}
          <div>
            <Link
              to="/"
              className="
                inline-block
                font-display
                text-black
                text-[44px]
                sm:text-[48px]
                lg:text-[50px]
                leading-none
                tracking-[-0.045em]
                transition-opacity
                duration-300
                hover:opacity-75
              "
            >
              ALODRA
            </Link>

            <p
              className="
                mt-7
                max-w-[330px]
                text-[14px]
                sm:text-[15px]
                leading-[1.75]
                text-[#625D57]
              "
            >
              Thoughtful skincare essentials for simple
              routines, real skin, and brighter everyday
              moments.
            </p>

            {/* FOLLOW US */}
            <p
              className="
                mt-9
                text-[10px]
                sm:text-[11px]
                uppercase
                tracking-[0.2em]
                text-[#B85D6C]
              "
            >
              Follow Us
            </p>

            <div className="flex items-center gap-3 mt-4">
              {/* Instagram */}
              <a
                href="https://www.instagram.com/alodra.in?stkn=MXEybTYwdXVnZWZkbQ=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="
                  w-[44px]
                  h-[44px]
                  rounded-full
                  border
                  border-[#D3C6BB]
                  flex
                  items-center
                  justify-center
                  text-[#B85D6C]
                  transition-all
                  duration-300
                  hover:bg-[#B85D6C]
                  hover:text-white
                  hover:border-[#B85D6C]
                "
              >
                <Instagram
                  size={18}
                  strokeWidth={1.4}
                />
              </a>

              {/* Facebook */}
              <a
                href="#"
                aria-label="Facebook"
                className="
                  w-[44px]
                  h-[44px]
                  rounded-full
                  border
                  border-[#D3C6BB]
                  flex
                  items-center
                  justify-center
                  text-[#B85D6C]
                  transition-all
                  duration-300
                  hover:bg-[#B85D6C]
                  hover:text-white
                  hover:border-[#B85D6C]
                "
              >
                <Facebook
                  size={18}
                  strokeWidth={1.4}
                />
              </a>

              {/* YouTube */}
              <a
                href="#"
                aria-label="YouTube"
                className="
                  w-[44px]
                  h-[44px]
                  rounded-full
                  border
                  border-[#D3C6BB]
                  flex
                  items-center
                  justify-center
                  text-[#B85D6C]
                  transition-all
                  duration-300
                  hover:bg-[#B85D6C]
                  hover:text-white
                  hover:border-[#B85D6C]
                "
              >
                <Youtube
                  size={18}
                  strokeWidth={1.4}
                />
              </a>

              {/* Pinterest */}
              <a
                href="#"
                aria-label="Pinterest"
                className="
                  w-[44px]
                  h-[44px]
                  rounded-full
                  border
                  border-[#D3C6BB]
                  flex
                  items-center
                  justify-center
                  text-[#B85D6C]
                  text-[15px]
                  font-medium
                  transition-all
                  duration-300
                  hover:bg-[#B85D6C]
                  hover:text-white
                  hover:border-[#B85D6C]
                "
              >
                P
              </a>
            </div>
          </div>

          {/* =====================================================
              COMPANY
          ===================================================== */}
          <div className="lg:pt-1">
            <h3
              className="
                text-[11px]
                uppercase
                tracking-[0.2em]
                text-[#B85D6C]
                mb-8
              "
            >
              Company
            </h3>

            <ul className="flex flex-col gap-[19px]">
              <li>
                <Link
                  to="/about"
                  className="footer-link"
                >
                  About Us
                </Link>
              </li>

              <li>
                <Link
                  to="/contact"
                  className="footer-link"
                >
                  Contact Details
                </Link>
              </li>

              <li>
                <Link
                  to="/shop"
                  className="footer-link"
                >
                  Products
                </Link>
              </li>

              <li>
                <Link 
                to="/pricing-payment"
                className="footer-link">
                  Pricing & Payment 
                </Link>
              </li>
            </ul>
          </div>

          {/* =====================================================
              SUPPORT
          ===================================================== */}
          <div className="lg:pt-1">
            <h3
              className="
                text-[11px]
                uppercase
                tracking-[0.2em]
                text-[#B85D6C]
                mb-8
              "
            >
              Support
            </h3>

            <ul className="flex flex-col gap-[19px]">
              <li>
                <Link
                  to="/shipping-policy"
                  className="footer-link"
                >
                  Shipping Policy
                </Link>
              </li>

              <li>
                <Link
                  to="/cancellation-replacement"
                  className="footer-link"
                >
                  Cancellation &amp; Replacement
                </Link>
              </li>
                

              <li>
                <Link
                  to="/privacy-policy"
                  className="footer-link"
                >
                  Privacy Policy
                </Link>
              </li>

              <li>
                <Link
                  to="/contact"
                  className="footer-link"
                >
                  Help Center
                </Link>
              </li>
            </ul>
          </div>

          {/* =====================================================
              LEGAL
          ===================================================== */}
          <div className="lg:pt-1">
            <h3
              className="
                text-[11px]
                uppercase
                tracking-[0.2em]
                text-[#B85D6C]
                mb-8
              "
            >
              Legal
            </h3>

            <ul className="flex flex-col gap-[19px]">
              <li>
                <Link
                to="/terms-and-conditions"
                className="footer-link"
                >
                Terms & Conditions
                </Link>
              </li>

              <li>
                <Link
                  to="/shipping-policy"
                  className="footer-link"
                >
                  Shipping Policy
                </Link>
              </li>

              <li>
                <Link
                  to="/cancellation-replacement"
                  className="footer-link"
                >
                  Cancellation &amp; Replacement
                </Link>
              </li>

              <li>
                <Link
                  to="/pricing-payment"
                  className="footer-link"
                >
                  Pricing &amp; Payment
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* =====================================================
          BOTTOM COPYRIGHT
      ===================================================== */}
      <div
        className="
          border-t
          border-[#DDD2C8]
          px-6
          sm:px-10
          lg:px-16
          xl:px-20
          py-5
        "
      >
        <div
          className="
            max-w-[1720px]
            mx-auto
            flex
            flex-col
            sm:flex-row
            items-center
            justify-between
            gap-3
          "
        >
          <p
            className="
              text-[10px]
              sm:text-[11px]
              text-[#777069]
            "
          >
            © {new Date().getFullYear()} Alodra. All rights reserved.
          </p>

          <p
            className="
              text-[10px]
              sm:text-[11px]
              text-[#777069]
            "
          >
            Simple care. Brighter days.
          </p>
        </div>
      </div>

      {/* =====================================================
          LINK HOVER
      ===================================================== */}
      <style>{`
        .footer-link {
          display: inline-block;
          font-size: 15px;
          line-height: 1.4;
          color: #403B37;
          transition:
            color 200ms ease,
            transform 200ms ease;
        }

        .footer-link:hover {
          color: #B85D6C;
          transform: translateX(2px);
        }

        @media (max-width: 640px) {
          .footer-link {
            font-size: 14px;
          }
        }
      `}</style>
    </footer>
  );
}