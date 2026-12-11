// Folder card: Uiverse.io by santhosh_2608 - https://uiverse.io/santhosh_2608/slippery-earwig-19
// MIT License, Copyright (c) santhosh_2608 (Santhosh Reddy). Styles live in styles/uiverse.css (prefixed mf-).
import { useId } from "react";
import { useI18n } from "../../i18n/index.jsx";

const ITEMS = [["Summarise chapter 3", false], ["Review the lab slides", true], ["Solve the 2023 past paper", false], ["Revise graph theory", true], ["Ask Stacks AI to explain", false], ["Share notes with the class", false]];

export default function FolderNotes() {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="mf-viewport">
      <input type="checkbox" id={id} className="mf-check" aria-label={t("type.notes")} />
      <div className="mf">
        <div className="mf-glow" />
        <div className="mf-back" /><div className="mf-tab" /><div className="mf-swoop" />
        <div className="mf-paper">
          <div className="mf-head">
            <span className="mf-date">Week 5 <span className="mf-time">{t("type.notes")}</span></span>
            <div className="mf-head-right">
              <svg className="mf-dots" viewBox="0 0 16 16" fill="currentColor"><path d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z" /></svg>
              <label htmlFor={id} className="mf-done">Done</label>
            </div>
          </div>
          <div className="mf-body">
            <div className="mf-list">
              {ITEMS.map(([text, done]) => (
                <label key={text} className="mf-item"><input type="checkbox" className="mf-cb" defaultChecked={done} /><span className="mf-text">{text}</span></label>
              ))}
            </div>
            <span className="mf-title">Today's study list</span>
            <div className="mf-foot">Share them on <span className="mf-tag">#stacks</span></div>
          </div>
        </div>
        <label htmlFor={id} className="mf-front">
          <div className="mf-shine" />
          <div className="mf-top">
            <div className="mf-titles"><span className="mf-name">{t("type.notes")}</span><span className="mf-sub">Study &amp; revision</span></div>
            <div className="mf-icons">
              <svg viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" /></svg>
              <svg viewBox="0 0 24 24"><path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.06-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.73,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.06,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.43-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.49-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z" /></svg>
            </div>
          </div>
          <div className="mf-bottom">{t("nav.discover")}</div>
        </label>
      </div>
    </div>
  );
}
