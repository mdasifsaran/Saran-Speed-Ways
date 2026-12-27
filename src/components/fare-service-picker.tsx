"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronDown, Truck } from "lucide-react";
import { type FareVehicle, formatFare } from "@/lib/fare";
import styles from "./fare-service-picker.module.css";

export function FareServicePicker({
  vehicles,
  value,
  onChange,
  disabled,
}: {
  vehicles: FareVehicle[];
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const id = useId();
  const popup = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typing = useRef({ value: "", time: 0 });
  const [open, setOpen] = useState(false);
  const selected = vehicles.find((v) => v.id === value);

  const position = useCallback(() => {
    if (!popup.current || !trigger.current) return;
    const box = trigger.current.getBoundingClientRect();
    const width = Math.min(Math.max(box.width, 480), window.innerWidth - 24);
    const below = window.innerHeight - box.bottom - 20;
    const above = box.top - 20;
    const upwards = below < 240 && above > below;
    const height = Math.max(100, Math.min(460, upwards ? above : below));
    Object.assign(popup.current.style, {
      width: `${width}px`,
      maxHeight: `${height}px`,
      left: `${Math.max(12, Math.min(box.left, window.innerWidth - width - 12))}px`,
      top: upwards ? "auto" : `${box.bottom + 8}px`,
      bottom: upwards ? `${window.innerHeight - box.top + 8}px` : "auto",
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    function onScroll(event: Event) {
      if (event.target instanceof Node && popup.current?.contains(event.target))
        return;
      position();
    }
    window.addEventListener("resize", position);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, position]);

  function show() {
    if (disabled) return;
    position();
    popup.current?.showPopover();
  }

  function choose(id: string) {
    onChange(id);
    popup.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.picker}>
      <label id={`${id}-label`} htmlFor={`${id}-trigger`}>
        Vehicle / service
      </label>
      <button
        ref={trigger}
        id={`${id}-trigger`}
        className={styles.trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        popoverTarget={`${id}-popup`}
        onClick={position}
        onKeyDown={(event) => {
          if (["ArrowDown", "ArrowUp"].includes(event.key)) {
            event.preventDefault();
            show();
          }
        }}
      >
        <span id={`${id}-value`}>
          {selected?.name ?? "Choose a vehicle or service"}
        </span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div
        ref={popup}
        id={`${id}-popup`}
        popover="auto"
        className={styles.popup}
        onToggle={(event) => {
          const expanded = event.currentTarget.matches(":popover-open");
          setOpen(expanded);
          if (expanded) {
            const option =
              list.current?.querySelector<HTMLButtonElement>(
                '[aria-selected="true"]',
              ) ??
              list.current?.querySelector<HTMLButtonElement>('[role="option"]');
            option?.focus({ preventScroll: true });
            option?.scrollIntoView({ block: "nearest" });
          }
        }}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            event.relatedTarget !== trigger.current &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            popup.current?.hidePopover();
        }}
      >
        <div className={styles.heading}>
          <span>
            <Truck size={18} aria-hidden="true" /> Choose your service
          </span>
          <Link href="/services">
            Explore all services <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div
          ref={list}
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className={styles.options}
          onKeyDown={(event) => {
            const options = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>(
                '[role="option"]',
              ),
            );
            const current = options.indexOf(
              document.activeElement as HTMLButtonElement,
            );
            let next = -1;
            if (event.key === "ArrowDown")
              next = (current + 1) % options.length;
            else if (event.key === "ArrowUp")
              next = (current - 1 + options.length) % options.length;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = options.length - 1;
            else if (event.key === "Escape") {
              event.preventDefault();
              popup.current?.hidePopover();
              trigger.current?.focus({ preventScroll: true });
            } else if (
              event.key.length === 1 &&
              event.key !== " " &&
              !event.ctrlKey &&
              !event.metaKey &&
              !event.altKey
            ) {
              const now = Date.now();
              typing.current = {
                value:
                  (now - typing.current.time < 700
                    ? typing.current.value
                    : "") + event.key.toLowerCase(),
                time: now,
              };
              next = vehicles.findIndex((v) =>
                v.name.toLowerCase().startsWith(typing.current.value),
              );
            }
            if (next >= 0) {
              event.preventDefault();
              options[next]?.focus();
            }
          }}
        >
          {vehicles.map((vehicle) => (
            <button
              type="button"
              role="option"
              aria-selected={vehicle.id === value}
              tabIndex={-1}
              className={styles.option}
              key={vehicle.id}
              onClick={() => choose(vehicle.id)}
            >
              <span>
                <strong>{vehicle.name}</strong>
                <small>{formatFare(vehicle.perKm)} / km</small>
              </span>
              {vehicle.id === value && <Check size={18} aria-hidden="true" />}
            </button>
          ))}
        </div>
        <p className={styles.note}>
          Transport rates per kilometre. Additional service charges are
          confirmed with your quotation.
        </p>
      </div>
      {selected && (
        <span className={styles.rate}>
          Current rate <strong>{formatFare(selected.perKm)} / km</strong>
        </span>
      )}
    </div>
  );
}
