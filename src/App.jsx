
import { useEffect, useMemo, useRef, useState } from "react";
import { jsPDF } from "jspdf";
import "./App.css";

const STORAGE_KEY = "nhqb_house_exact_2026_custom_questions_v2";

const INTERNAL_SECTIONS = [
  { title: "Walls and Ceilings", items: [
    "Plastering and dry lining - Joints not visible, reasonably uniform, and free from shrinkage, popped screws, imperfections, visibly flat and plumb. Jointing tape is fully covered.",
    "Minor imperfections and textural differences may be present, especially around lights and other fittings. These are expected and considered acceptable.",
    "Finishes - Paint is evenly applied and free from runs or prominent brush marks. Paint splashes are not visible on switches, sockets, etc."
  ]},
  { title: "Floors", items: [
    "Flat and free from excessive noise/creaks when walking on them. Floor patterns and joints reasonably square with the walls.",
    "Tiled/timber/laminate finishes square to walls, except by design, with consistent spacing.",
    "Carpets are free from defects, fault lines, ripples, lumps, and bumps, and neatly fitted with door threshold bars installed where required."
  ]},
  { title: "Loft", items: [
    "Hatch - Operating freely, undamaged, securely fixed.",
    "Ladder - If fitted, stable and properly fixed.",
    "Felt - Even and free from damage. Overlapped and fixed around junctions and valleys.",
    "Ducting - Complete runs are fixed at both ends. Free from excessive loops and folds.",
    "Insulation - Evenly laid.",
    "Cable and wires - Properly secured.",
    "Timbers - Evenly spaced and securely fixed. Undamaged and free from cracks, twisting or distortion with visible bracing."
  ]},
  { title: "Windows and Glazing", items: [
    "Handles, stays, and catches operate and are fitted square. Opens/closes without fouling.",
    "Undamaged and with a consistent, even finish.",
    "Free from obtrusive or bunched bubbles, particles, blisters, and other optical defects when viewed at a minimum of 2m away and not in direct sunlight.",
    "Window reveals square with even heads and sills.",
    "Frames undistorted and plumb.",
    "Seal around perimeter.",
    "Keys present."
  ]},
  { title: "Joinery", items: [
    "Skirting - Uniform finish with consistent gap to floors, maximum 5mm. Joints to present a continuous surface, allowing for normal shrinkage.",
    "Stairs - Strings to have a consistent fit and finish, free from protrusions. Quadrant, if fitted, secure and consistent.",
    "Stairs - Treads and risers should be even and securely fixed with no movement or excessive noise/creaks, and free from nails.",
    "Newels and handrails to have a minimum of 25mm between handrail and wall, secure and reasonably plumb, smooth finish without unusual projections."
  ]},
  { title: "Doors", items: [
    "Locks, handles, door furniture and catches operating, undamaged and fitted square. Opens/closes without fouling.",
    "Undamaged and with a consistent, even finish. Reveals square with even heads and sills. Frames undistorted and plumb. Suitable seal around perimeter. Draft excluders fitted as required and keys present.",
    "Fire doors (FD30) - Any fire doors within the property should be inspected in accordance with BSEN16034.",
    "Fire doors (FD30) - Gaps around the head and sides need to be between 2–4mm, and gaps at the base of the door should be no more than 4mm.",
    "Fire doors (FD30) - A self-closing mechanism must be fitted if applicable.",
    "Fire doors (FD30) - Kite marked ironmongery and hinges to be fitted in accordance with BSEN1935.",
    "Fire doors (FD30) - Intumescent strips are to be inspected and secured without damage.",
    "Fire doors (FD30) - Fire door ID plate to be present on the header of the door."
  ]},
  { title: "Fitted Joinery", items: [
    "Cupboards - Securely fixed, visually aligned and level with uniform gaps which allow for floor covering. Opens/closes without fouling.",
    "Cupboards - Locks, handles, door furniture, and catches are operating, undamaged, and fitted square. Matching finish and free from obvious abrasions and scratches when viewed from 0.5m. Shelves where applicable fitted and secure.",
    "Wardrobes - Securely fixed, visually aligned and level with uniform gaps which allow for floor covering. Opens/closes without fouling.",
    "Wardrobes - Locks, handles, door furniture, and catches are operating, undamaged, and fitted square. Matching finish and free from obvious abrasions and scratches when viewed from 0.5m. Shelves where applicable fitted and secure.",
    "Drawers - Securely fixed, visually aligned and level with uniform gaps. Opens/closes without fouling and soft closes where applicable.",
    "Drawers - Locks, handles, and drawer furniture are operating, undamaged, and fitted square.",
    "Drawers - Matching finish and free from obvious abrasions and scratches when viewed from 0.5m. Dividers/liners where applicable fitted and secure.",
    "Plinths - Securely fixed, visually aligned and level with uniform gaps.",
    "Plinths - Matching finish and free from obvious abrasions and scratches when viewed from 0.5m. Illuminations are working where applicable.",
    "Kitchen fittings - Securely fixed, visually aligned and level with uniform gaps which allow for floor covering where applicable. Opens/closes without fouling.",
    "Kitchen fittings - Locks, handles, door furniture, and catches are operating, undamaged, and fitted square. Matching finish and free from obvious abrasions and scratches when viewed from 0.5m. Shelves where applicable fitted, secure and operating where articulated.",
    "Kitchen fittings - Drawer dividers/liners where applicable fitted and secure.",
    "Kitchen fittings - Illuminations are working where applicable."
  ]},
  { title: "Tiles", items: [
    "Complete and free from cracks and scratches. Joints are consistent, straight, and in alignment unless by design. Joints and patterns are square to walls, floors, and ceilings unless by design. Grout lines are well filled with no voids, and mastic sealant to wet areas is neat, tidy, and consistent."
  ]},
  { title: "Sanitary Ware - Baths", items: [
    "Baths - Except by design, all fittings are securely fixed with pipes hidden and free from obvious damage.",
    "Baths - All checked for normal operation, adequate water flow, hot and cold operation the right way round. Free from any unusual noise.",
    "Baths - Visibly aligned and level/plumb.",
    "Baths - Wet junctions, where accessible by design, have complete seals and a consistent, compact, neat, and tidy finish. All wet joints are visibly free from leaks.",
    "Baths - Over-bath shower screens are to be clean and securely fixed with neat silicone sealant in place.",
    "Baths - Bath filled to overflow, free from movement and unusual noises.",
    "Baths - Drainage effective and free from gurgling or back-up.",
    "Baths - Fittings free from obvious abrasions, scratches, and chips.",
    "Baths - Plugs and chains are operating correctly."
  ]},
  { title: "Sanitary Ware - Shower Trays / Cubicles / Wet Rooms", items: [
    "Shower trays - Free from obvious abrasions, scratches, and chips.",
    "Shower trays - Securely fixed with neat silicone sealant in place.",
    "Shower trays - Shower run to check overflow, free from movement and unusual noises.",
    "Shower trays - Drainage is effective and free from gurgling or back-up.",
    "Cubicles/wet rooms - Screens to be clean and securely fixed with neat silicone sealant in place.",
    "Cubicles/wet rooms - Drainage is effective and free from gurgling or back-up.",
    "Cubicles/wet rooms - Fittings free from conspicuous abrasions, scratches, and chips."
  ]},
  { title: "Sanitary Ware - Basins", items: [
    "Basins - Except by design, all fittings are securely fixed with pipes hidden and free from obvious damage.",
    "Basins - All checked for normal operation, adequate water flow, hot and cold operation the right way round. Note any pipe noise.",
    "Basins - Visibly aligned, level and plumb.",
    "Basins - Wet junctions, where accessible by design, have complete seals and a consistent, compact, neat, and tidy finish. All wet joints are visibly free from leaks.",
    "Basins - Basin filled to overflow, free from movement and unusual noises.",
    "Basins - Drainage is effective and free from gurgling or back-up.",
    "Basins - Fittings free from obvious abrasions, scratches, and chips.",
    "Basins - Plugs and chains are operating correctly."
  ]},
  { title: "Sanitary Ware - Taps and Controls", items: [
    "Taps and controls - Except by design, all fittings are securely fixed with pipes hidden and free from obvious damage.",
    "Taps and controls - All checked for normal operation, adequate water flow, hot and cold operation the right way around. Note any pipe noise.",
    "Taps and controls - Visibly aligned.",
    "Taps and controls - Wet junctions, where accessible by design, have complete seals and a consistent, compact, neat, and tidy finish. All wet joints are visibly free from leaks.",
    "Taps and controls - Securely fixed with neat seals in place.",
    "Taps and controls - Fittings free from conspicuous abrasions, scratches, and chips.",
    "Taps and controls - Plugs and chains are operating correctly."
  ]},
  { title: "Sanitary Ware - Pedestals / Toilets / Other Bathroom Items", items: [
    "Pedestals - Securely fixed with pipes hidden and free from obvious damage.",
    "Pedestals - Visibly aligned, level, and plumb.",
    "Pedestals - Neat seals/sealant in place.",
    "Pedestals - Fittings free from conspicuous abrasions, scratches, and chips.",
    "Toilets and seats - Securely fixed with pipes hidden and free from obvious damage.",
    "Toilets and seats - Visibly aligned, level, and plumb.",
    "Toilets and seats - Neat seals/sealant in place.",
    "Toilets and seats - Fittings free from conspicuous abrasions, scratches, and chips.",
    "Toilets and seats - Securely fitted toilet seat with functioning soft close where appropriate.",
    "Shaving points - Securely fixed and free from obvious abrasions, scratches, and chips.",
    "Shaving points - Visibly aligned, level and square.",
    "Shaving points - Neat seals/sealant in place.",
    "Shaving points - Evidence of power supply.",
    "Towel rail - Wet junctions, where accessible by design, have complete seals, a consistent, compact, neat, and tidy finish, and are free from obvious damage. All wet joints are visibly free from leaks.",
    "Towel rail - Securely fixed and free from obvious abrasions, scratches, and chips.",
    "Towel rail - Visibly aligned, level, and square.",
    "Towel rail - Finished decorations behind."
  ]},
  { title: "Services", items: [
    "Lighting - Bulbs present and working. Lamps and switches flush, securely fixed, clean, and level unless by design.",
    "Sockets - Level and flush with the wall, and all sockets tested with a plug tester.",
    "Wiring - Neat and secure, where visible.",
    "Consumer unit - Level, clean, and labelled with blanks in place with no obvious gaps.",
    "Consumer unit - Safety stickers and next test due date stickers fitted.",
    "Ventilation system - Operating when the light is switched on and ensuring it is switched on at the spur. Grilles flush and secure.",
    "Heating - Operating and free from undue noise.",
    "Boiler - Working, casing undamaged, pipework tidy and concealed, free from unusual noise, flue sealed, and labelled with signature confirmation of correct installation.",
    "Air source heat pump - Where included in the sale, check that it has been installed; the unit will be external and the controls will be internal.",
    "Air source heat pump - The unit should be installed on a flat, solid surface outside the home.",
    "Air source heat pump - Access is available for maintenance and airflow around the unit.",
    "Radiators - Operational, undamaged, level, finished decorations behind, and free from leaks.",
    "Hot water tank - Free from leaks, the installer signed the label, and it is working.",
    "Hot water tank - Isolation valve present and working.",
    "Cold water tank - Free from leaks, lid present, and insulation present.",
    "Smoke/heat/CO detectors - Present, power light on, check operation.",
    "Security alarm - Present where specified; operation is to be shown at home demonstration.",
    "Doorbell - Present where specified, check operation."
  ]},
  { title: "Appliances", items: [
    "Hob/cooker - Check operation. Isolation switches are correctly labelled where applicable.",
    "Fridge/freezer - Check operation. Isolation switches are correctly labelled where applicable.",
    "Dishwasher - Check operation and drains correctly. Isolation switches are correctly labelled where applicable.",
    "Washing machine - Check operation, travel bar removed, and drains are correct. Isolation switches are correctly labelled where applicable.",
    "Other - Check operation of appliances. Please list."
  ]}
];

const ROOM_BY_ROOM = [
  "Porch","Hallway","Living room","Dining room","Study","Kitchen","Utility","WC","Main bedroom",
  "Bedroom 2","Bedroom 3","Bedroom 4","Bedroom 5","Ensuite 1","Ensuite 2","Bathroom 1","Bathroom 2","Airing cupboard"
];

const EXTERIOR_SECTIONS = [
  { title: "General", items: [
    "Health and safety - No open excavations, potholes, discarded materials, or trip hazards within the home and surrounding area.",
    "Scaffolding - Removed from home.",
    "Roads and footpaths - Base layer installed minimum. Street lighting where specified in place. No trip hazards.",
    "Tidiness - The external areas should be tidy, free from debris, and cleared of surplus building materials, though some minor finishing works may still be ongoing.",
    "Bricks and mortar - Consistent in texture, finish, colour, and excessive colour banding. Free from chips and marks greater than 15mm in diameter, except by design. Plumb and straight on plan and in section. Bed joints are straight horizontally and vertically, except by design.",
    "Render - Consistent texture, finish, and colour, flat, and free from crazing. Maximum 0.2mm width cracking permitted.",
    "Cladding - Consistent in finish and colour.",
    "Tile hanging - Consistent in finish and colour.",
    "Expansion joints - Filled, tidy and clean, full height.",
    "Weeps - Consistently installed, clean.",
    "Airbricks - Correctly installed, clean, and undamaged.",
    "DPC - Level. Minimum 150mm above finished ground level where visible and applicable.",
    "Flashing - Properly sealed and tidy finish."
  ]},
  { title: "Chimneys", items: [
    "Bricks and mortar - Consistent in texture, finish, colour, and excessive colour banding. Free from chips and marks greater than 15mm in diameter, except by design. Plumb and straight on plan and in section. Bed joints are straight horizontally and vertically, except by design.",
    "Render - Consistent texture, finish and colour, flat and free from crazing.",
    "Post/terminals - Straight and secure.",
    "Flashings - Properly sealed and tidy finish."
  ]},
  { title: "Roof", items: [
    "Tiles/ridges - Uniform in texture, finish, colour, and free from excessive colour banding, except by design. Free from cracked or slipped tiles/slates.",
    "Flat - Smooth and uniform in colour, texture and finish. Joints sealed. A ladder may be used to view surfaces less than 3 metres above ground level.",
    "Leadwork - Properly sealed and tidy finish."
  ]},
  { title: "Joinery", items: [
    "Facias, soffits, and bargeboards uniform in texture, finish, colour, and excessive colour banding, except by design and in place with clips."
  ]},
  { title: "Gutters", items: [
    "Gutters - Securely fixed and free from kinks, dips, gaps, and leaks. Note: leaks cannot be checked in dry weather.",
    "Downpipes - Securely fixed and free from damage, kinks, dips, gaps, and leaks. Note: leaks cannot be checked in dry weather.",
    "Butts - Securely fixed and free from kinks, dips, gaps, and leaks. Note: leaks cannot be checked in dry weather."
  ]},
  { title: "Balconies / Porches / Conservatories", items: [
    "Balconies where applicable - Clean. Railings securely fitted and with consistent finish.",
    "Porches - Correctly tied/sealed to main walls. Doors and windows operating lockable and scratch free with ironmongery intact. Assess as for other internal and external elements.",
    "Conservatories - Correctly tied/sealed to main walls. Doors and windows operating lockable and scratch free with ironmongery intact. Assess as for other internal and external elements."
  ]},
  { title: "Garages", items: [
    "Walls - Consistent in texture, finish, colour, and excessive colour banding. Free from chips and marks greater than 15mm in diameter, except by design. Plumb, and straight on plan and in section. Bed joints straight horizontally and vertically, except by design.",
    "Floors - Reasonably level, except by design.",
    "Roofs - Uniform in texture, finish, colour, except by design.",
    "Doors - Operating, lockable, dent, and scratch free with ironmongery/security chain intact. Frame is secure and undamaged. Prevents rain penetration at base. Threshold seal on personnel doors.",
    "Windows - Undamaged and with consistent, even finish. Reveals square with even heads and sills. Frames undistorted and plumb. Suitable seal around perimeter. Sill end caps present. Stone sills free from chips, abrasions, and stains.",
    "Services - Where applicable, light fittings, switches, and sockets should be clean, level, and in working order. Any conduit should be level and clean. Exposed cables are to be clipped and level, giving a tidy finish."
  ]},
  { title: "Surfaces / Drains / Vents", items: [
    "Paths and driveways - Reasonably level and stable, except by design. Complete, even surface finish for texture, and colour, except by design. Appropriate drainage away from property.",
    "Edgings and kerbs - Free from trip hazards. Securely fixed and level according to design.",
    "Lawns/landscaping - Free from dead areas and visible flooding. Free from rubbish and debris.",
    "Steps - Rises even and as design.",
    "Drains - Inspection chambers level, fixings in place, free from mortar or other surface coating debris. Lift and inspect internally for spoil, damage, flush water through.",
    "Vents - Extractors securely fixed, tidy, and sealed.",
    "Vents - Flues securely fixed, tidy, and sealed."
  ]},
  { title: "Exterior Windows and Doors", items: [
    "Windows - Undamaged and with consistent, even finish. Reveals square with even heads and sills. Frames undistorted and plumb. Suitable seal around perimeter. Sill end caps present. Stone sills free from chips, abrasions, and stains.",
    "Doors - Door furniture operating and fitted square. Opens/closes without fouling. Undamaged and with consistent, even finish. Reveals square with even heads and sills. Frames undistorted and plumb. Suitable seal around perimeter. Keys present."
  ]},
  { title: "Exterior Services / Stores / Boundaries / Other", items: [
    "Taps - Securely fixed, operating, and with acceptable flow.",
    "Lights - Bulbs present and working. Lamps and switches flush, securely fixed, clean, and level unless by design.",
    "Meter boxes - Securely fixed, level, clean, pipework sealed at entry points.",
    "Pipes - Securely fixed.",
    "Sheds - Consistent and even finish. Doors and windows open/close without fouling. Roof coverings complete and with a consistent finish free from holes and leaks.",
    "Greenhouses - Consistent and even finish. Doors and windows open/close without fouling. Roof coverings complete and with a consistent finish free from holes and leaks.",
    "Bin stores - Consistent and even finish. Doors and windows open/close without fouling. Roof coverings complete and with a consistent finish free from holes and leaks.",
    "Bike stores - Consistent and even finish. Doors and windows open/close without fouling. Roof coverings complete and with a consistent finish free from holes and leaks.",
    "Boundaries - Fences consistent and even finish, free from damage, with timbers treated where applicable.",
    "Boundaries - Walls consistent and even finish, free from damage, with timbers treated where applicable.",
    "Boundaries - Gates consistent and even finish, free from damage, with timbers treated where applicable. Gates square and aligned, open and close freely. Hinges, catches, and locks operate smoothly.",
    "Air source heat pumps - Where included within the sale, check that it has been installed. Unit will be external, controls will be internal.",
    "Air source heat pumps - Unit should be installed on a flat, solid surface outside the home.",
    "Air source heat pumps - Access available for maintenance and airflow around the unit.",
    "Solar PV panels - Where included within the sale, check they have been installed."
  ]}
];

function createChecklistItems(sections, prefix) {
  let counter = 1;
  return sections.flatMap((section) =>
    section.items.map((label) => ({
      id: `${prefix}-${counter++}`,
      section: section.title,
      label,
      locked: true,
      custom: false,
      status: "",
      comments: "",
      photos: [],
      includeInReport: true,
    }))
  );
}

function createRoomItems() {
  return ROOM_BY_ROOM.map((room, index) => ({
    id: `room-${index + 1}`,
    room,
    locked: true,
    custom: false,
    status: "",
    comments: "",
    photos: [],
    includeInReport: true,
  }));
}

function createNewProject(projectNumber = 1) {
  const now = new Date();
  const id = `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    savedAt: now.toISOString(),
    companyName: "SNAG & SAVE",
    projectName: `Inspection Project ${projectNumber}`,
    reportTitle: "INSPECTION REPORT",
    reportSubtitle: "INSPECT • IDENTIFY • RESOLVE",
    inspectorName: "",
    inspectorAssociation: "",
    inspectorContact: "",
    clientName: "",
    developerName: "",
    plotNumber: "",
    inspectionDate: "",
    propertyAddress: "",
    propertyDescription: "",
    roomLocationNotes: "",
    inspectionLimitations: "",
    otherNotes: "",
    coverPhoto: "",
    headerLogo: "",
    footerLogoLeft: "",
    footerLogoRight: "",
    pdfBackgroundImage: "",
    pdfBackgroundOpacity: 0.12,
    pdfBackground: true,
    showDefectSummaryInPdf: true,
    inspectorSignature: "",
    clientSignature: "",
    internalItems: createChecklistItems(INTERNAL_SECTIONS, "int"),
    roomItems: createRoomItems(),
    exteriorItems: createChecklistItems(EXTERIOR_SECTIONS, "ext"),
  };
}

function mergeOfficialItems(project) {
  const fresh = createNewProject(1);
  const merge = (oldItems = [], newItems = []) => {
    const oldById = new Map(oldItems.map((x) => [x.id, x]));
    const official = newItems.map((item) => ({ ...item, ...(oldById.get(item.id) || {}), label: item.label, room: item.room, locked: true, custom: false }));
    const custom = oldItems.filter((x) => x.custom === true).map((x) => ({ ...x, includeInReport: x.includeInReport !== false, photos: Array.isArray(x.photos) ? x.photos : [] }));
    return [...official, ...custom];
  };
  const cleanCompanyName = !project.companyName || project.companyName === "SNAG & SAVE LTD" ? "SNAG & SAVE" : project.companyName;
  return {
    ...fresh,
    ...project,
    companyName: cleanCompanyName,
    reportTitle: project.reportTitle || fresh.reportTitle,
    reportSubtitle: project.reportSubtitle || fresh.reportSubtitle,
    footerLogoLeft: project.footerLogoLeft || "",
    footerLogoRight: project.footerLogoRight || "",
    pdfBackgroundImage: project.pdfBackgroundImage || "",
    pdfBackgroundOpacity: project.pdfBackgroundOpacity || 0.12,
    pdfBackground: project.pdfBackground !== false,
    showDefectSummaryInPdf: project.showDefectSummaryInPdf !== false,
    internalItems: merge(project.internalItems, fresh.internalItems),
    roomItems: merge(project.roomItems, fresh.roomItems),
    exteriorItems: merge(project.exteriorItems, fresh.exteriorItems),
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const first = createNewProject(1);
      return { projects: [first], currentProjectId: first.id };
    }
    const parsed = JSON.parse(raw);
    if (!parsed?.projects?.length) {
      const first = createNewProject(1);
      return { projects: [first], currentProjectId: first.id };
    }
    return { ...parsed, projects: parsed.projects.map(mergeOfficialItems) };
  } catch {
    const first = createNewProject(1);
    return { projects: [first], currentProjectId: first.id };
  }
}

function SignaturePad({ title, value, onChange }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const ratio = window.devicePixelRatio || 1;
    const width = wrapper.clientWidth || 500;
    const height = 180;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    ctx.scale(ratio, ratio);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, width, height);
      img.src = value;
    }
  }, [value]);

  const getPoint = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const source = event.touches?.[0] || event;
    return { x: source.clientX - rect.left, y: source.clientY - rect.top };
  };
  const startDrawing = (event) => { drawingRef.current = true; lastPointRef.current = getPoint(event); };
  const draw = (event) => {
    if (!drawingRef.current) return;
    event.preventDefault?.();
    const ctx = canvasRef.current.getContext("2d");
    const point = getPoint(event);
    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    lastPointRef.current = point;
  };
  const stopDrawing = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    onChange(canvasRef.current.toDataURL("image/png"));
  };

  return (
    <div className="signature-card">
      <div className="signature-title">{title}</div>
      <div ref={wrapperRef} className="signature-canvas-wrap">
        <canvas ref={canvasRef} className="signature-canvas" onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
      </div>
      <div className="signature-actions"><button type="button" onClick={() => onChange("")}>Clear</button></div>
    </div>
  );
}

function StatCard({ label, value }) {
  return <div className="stat-card"><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div>;
}

function Field({ label, value, onChange, type = "text", full = false }) {
  return <div className={`field ${full ? "full-span" : ""}`}><label>{label}</label><input type={type} value={value || ""} onChange={(e) => onChange(e.target.value)} /></div>;
}

function TextAreaField({ label, value, onChange, placeholder }) {
  return <div className="field full-span"><label>{label}</label><textarea className="long-text" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /></div>;
}

function ChecklistCard({ item, title, collection, updateItem, addPhotos, removePhoto, renameCustom, deleteCustom, showSection = false }) {
  return (
    <div className="check-card">
      {showSection && item.section && <div className="small-tag">{item.section}</div>}
      <div className="check-title-row">
        <div className="check-title">{title}</div>
        {item.custom && (
          <div className="room-actions">
            <button type="button" onClick={() => renameCustom(collection, item.id)}>Rename</button>
            <button type="button" onClick={() => deleteCustom(collection, item.id)}>Remove</button>
          </div>
        )}
      </div>
      {item.locked && <div className="helper-text">Official NHQB check - locked</div>}
      {item.custom && <div className="small-tag">Custom SNAG&SAVE additional question</div>}
      <label className="report-toggle">
        <input type="checkbox" checked={item.includeInReport !== false} onChange={(e) => updateItem(collection, item.id, { includeInReport: e.target.checked })} />
        Show this item in PDF / Word report
      </label>
      <div className="standard-line">
        <span className="standard-label">STANDARD MET:</span>
        <button className={`yn-btn ${item.status === "yes" ? "active yes" : ""}`} onClick={() => updateItem(collection, item.id, { status: "yes" })} type="button">YES</button>
        <button className={`yn-btn ${item.status === "no" ? "active no" : ""}`} onClick={() => updateItem(collection, item.id, { status: "no" })} type="button">NO</button>
        <button className={`yn-btn ${item.status === "na" ? "active na" : ""}`} onClick={() => updateItem(collection, item.id, { status: "na" })} type="button">N/A</button>
      </div>
      <div className="status-line">Selected: <strong>{item.status === "na" ? "N/A" : item.status ? item.status.toUpperCase() : "-"}</strong></div>
      <label className="field-label">Comments / actions required</label>
      <textarea className="comment-box" value={item.comments || ""} onChange={(e) => updateItem(collection, item.id, { comments: e.target.value })} placeholder="Write the details of the defect / action required here." />
      <label className="field-label">Photos (multiple allowed)</label>
      <input className="file-input" type="file" multiple accept="image/*" onChange={(e) => addPhotos(collection, item.id, e.target.files)} />
      {item.photos?.length > 0 && (
        <div className="photo-grid">
          {item.photos.map((photo) => (
            <div key={photo.id} className="photo-card">
              <img src={photo.dataUrl} alt={photo.name} />
              <div className="photo-name">{photo.name}</div>
              <button type="button" onClick={() => removePhoto(collection, item.id, photo.id)}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ChecklistSection({ title, items, collection, updateItem, addPhotos, removePhoto, renameCustom, deleteCustom }) {
  return (
    <div className="section-block">
      <h3>{title}</h3>
      <div className="checklist-grid">
        {items.map((item) => (
          <ChecklistCard key={item.id} item={item} title={item.label || item.room} collection={collection} updateItem={updateItem} addPhotos={addPhotos} removePhoto={removePhoto} renameCustom={renameCustom} deleteCustom={deleteCustom} />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [store, setStore] = useState(loadStore);
  const [search, setSearch] = useState("");
  const [showBrandingSettings, setShowBrandingSettings] = useState(false);
  const [appVersion, setAppVersion] = useState("");
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [updateStatus, setUpdateStatus] = useState("Ready");
  const [updateProgress, setUpdateProgress] = useState(null);
  const [updateDownloaded, setUpdateDownloaded] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [activeSection, setActiveSection] = useState("overview");
  const importFileRef = useRef(null);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(store)), [store]);

  useEffect(() => {
    if (window.snagSaveUpdater?.getVersion) {
      window.snagSaveUpdater.getVersion().then((version) => setAppVersion(version || "")).catch(() => {});
    }

    const removeStatusListener = window.snagSaveUpdater?.onStatus?.((payload) => {
      if (!payload) return;
      setUpdateStatus(payload.message || "Updater ready");
      if (payload.status === "downloaded") setUpdateDownloaded(true);
      if (payload.status === "checking") {
        setUpdateDownloaded(false);
        setUpdateProgress(null);
      }
    });

    const removeProgressListener = window.snagSaveUpdater?.onProgress?.((payload) => {
      if (!payload) return;
      setUpdateProgress(Math.round(payload.percent || 0));
      setUpdateStatus(`Downloading update... ${Math.round(payload.percent || 0)}%`);
    });

    return () => {
      removeStatusListener?.();
      removeProgressListener?.();
    };
  }, []);


  const sidebarItems = [
    { id: "overview", label: "Overview" },
    { id: "projects", label: "Projects" },
    { id: "report-selection", label: "Report selection" },
    { id: "settings", label: "Settings" },
    { id: "inspection-details", label: "Inspection details" },
    { id: "search", label: "Search" },
    { id: "defects", label: "Defects" },
    { id: "internal", label: "Internal" },
    { id: "rooms", label: "Rooms" },
    { id: "exterior", label: "Exterior" },
    { id: "signatures", label: "Signatures" },
    { id: "notes", label: "Notes" },
  ];

  const scrollToSection = (id) => {
    setActiveSection(id);
    const section = document.getElementById(id);
    const main = document.querySelector(".pro-main");

    if (!section || !main) return;

    const mainRect = main.getBoundingClientRect();
    const sectionRect = section.getBoundingClientRect();
    const offset = sectionRect.top - mainRect.top + main.scrollTop - 18;

    main.scrollTo({
      top: offset,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const main = document.querySelector(".pro-main");
    if (!main) return;

    const onScroll = () => {
      let current = "overview";
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const item of sidebarItems) {
        const section = document.getElementById(item.id);
        if (!section) continue;

        const distance = Math.abs(section.getBoundingClientRect().top - main.getBoundingClientRect().top - 24);

        if (distance < bestDistance) {
          bestDistance = distance;
          current = item.id;
        }
      }

      setActiveSection(current);
    };

    main.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => main.removeEventListener("scroll", onScroll);
  }, [store.currentProjectId, search, showBrandingSettings]);


  const checkForUpdatesNow = async () => {
    if (!window.snagSaveUpdater?.checkForUpdates) {
      alert("Updater is not available in development mode. Test this from the installed app.");
      return;
    }

    try {
      const result = await window.snagSaveUpdater.checkForUpdates();
      alert(result?.message || "Checking for updates...");
    } catch (error) {
      alert("Could not check for updates. Please try again later.");
    }
  };

  const installDownloadedUpdate = async () => {
    if (!window.snagSaveUpdater?.installUpdate) {
      alert("Install update is not available.");
      return;
    }

    await window.snagSaveUpdater.installUpdate();
  };

  const showAboutVersion = () => {
    setShowAboutModal(true);
  };

  const currentProject = store.projects.find((p) => p.id === store.currentProjectId) || store.projects[0];

  const updateProject = (patch) => {
    setStore((prev) => ({ ...prev, projects: prev.projects.map((p) => p.id === prev.currentProjectId ? { ...p, ...patch, savedAt: new Date().toISOString() } : p) }));
  };

  const updateProjectItem = (collection, id, patch) => {
    setStore((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => p.id === prev.currentProjectId ? {
        ...p,
        savedAt: new Date().toISOString(),
        [collection]: p[collection].map((item) => item.id === id ? { ...item, ...patch } : item),
      } : p),
    }));
  };

  const createProject = () => {
    setStore((prev) => {
      const project = createNewProject(prev.projects.length + 1);
      return { projects: [...prev.projects, project], currentProjectId: project.id };
    });
  };

  const duplicateProject = () => {
    setStore((prev) => {
      const copy = structuredClone(currentProject);
      copy.id = `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      copy.projectName = `${copy.projectName} Copy`;
      copy.savedAt = new Date().toISOString();
      return { projects: [...prev.projects, copy], currentProjectId: copy.id };
    });
  };

  const deleteCurrentProject = () => {
    if (store.projects.length === 1) return alert("You must keep at least one project.");
    if (!window.confirm(`Delete project "${currentProject.projectName}"?`)) return;
    setStore((prev) => {
      const remaining = prev.projects.filter((p) => p.id !== prev.currentProjectId);
      return { projects: remaining, currentProjectId: remaining[0].id };
    });
  };

  const fileToBase64 = async (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ id: `${Date.now()}-${Math.random()}`, name: file.name, dataUrl: String(reader.result) });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const singleFileToBase64 = async (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const setSingleImage = async (field, fileList) => {
    const file = fileList?.[0];
    if (!file) return;
    updateProject({ [field]: await singleFileToBase64(file) });
  };

  const addPhotos = async (collection, id, fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const photos = [];
    for (const file of files) photos.push(await fileToBase64(file));
    const source = currentProject[collection].find((item) => item.id === id);
    if (!source) return;
    updateProjectItem(collection, id, { photos: [...(source.photos || []), ...photos] });
  };

  const removePhoto = (collection, id, photoId) => {
    const source = currentProject[collection].find((item) => item.id === id);
    updateProjectItem(collection, id, { photos: (source.photos || []).filter((p) => p.id !== photoId) });
  };

  const addCustomQuestion = (collection, sectionTitle = "") => {
    const isRoom = collection === "roomItems";
    const defaultText = isRoom
      ? "New custom room / area"
      : collection === "exteriorItems"
        ? "New custom exterior question"
        : "New custom internal question";

    const item = {
      id: `custom-${collection}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      section: isRoom ? undefined : sectionTitle || (collection === "exteriorItems" ? "Custom Exterior Questions" : "Custom Internal Questions"),
      room: isRoom ? defaultText : undefined,
      label: isRoom ? undefined : defaultText,
      locked: false,
      custom: true,
      status: "",
      comments: "",
      photos: [],
      includeInReport: true,
    };

    updateProject({ [collection]: [...currentProject[collection], item] });

    setTimeout(() => {
      window.alert("Custom question added. Scroll to the custom section and press Rename to edit it.");
    }, 100);
  };

  const renameCustom = (collection, id) => {
    const item = currentProject[collection].find((x) => x.id === id);
    if (!item?.custom) return;
    const label = window.prompt("Rename custom question:", item.label || item.room || "");
    if (!label?.trim()) return;
    updateProjectItem(collection, id, collection === "roomItems" ? { room: label.trim() } : { label: label.trim() });
  };

  const deleteCustom = (collection, id) => {
    const item = currentProject[collection].find((x) => x.id === id);
    if (!item?.custom) return;
    if (!window.confirm("Remove this custom question?")) return;
    updateProject({ [collection]: currentProject[collection].filter((x) => x.id !== id) });
  };

  const setAllIncludeInReport = (collection, includeInReport) => {
    updateProject({ [collection]: currentProject[collection].map((item) => ({ ...item, includeInReport })) });
  };

  const exportJsonBackup = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "snag-save-projects-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };

  const importJsonBackup = async (file) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed?.projects?.length) return alert("Invalid backup file.");
      setStore({ ...parsed, projects: parsed.projects.map(mergeOfficialItems) });
      alert("Backup imported successfully.");
    } catch {
      alert("Could not import backup file.");
    }
  };

  const allItems = useMemo(() => [...currentProject.internalItems, ...currentProject.roomItems, ...currentProject.exteriorItems], [currentProject]);
  const reportInternalItems = currentProject.internalItems.filter((i) => i.includeInReport !== false);
  const reportRoomItems = currentProject.roomItems.filter((i) => i.includeInReport !== false);
  const reportExteriorItems = currentProject.exteriorItems.filter((i) => i.includeInReport !== false);
  const reportItems = [...reportInternalItems, ...reportRoomItems, ...reportExteriorItems];

  const stats = useMemo(() => ({
    yes: allItems.filter((x) => x.status === "yes").length,
    no: allItems.filter((x) => x.status === "no").length,
    na: allItems.filter((x) => x.status === "na").length,
    unanswered: allItems.filter((x) => !x.status).length,
    photos: allItems.reduce((s, x) => s + (x.photos?.length || 0), 0),
    total: allItems.length,
    official: allItems.filter((x) => !x.custom).length,
    custom: allItems.filter((x) => x.custom).length,
  }), [allItems]);

  const reportStats = useMemo(() => ({
    yes: reportItems.filter((x) => x.status === "yes").length,
    no: reportItems.filter((x) => x.status === "no").length,
    na: reportItems.filter((x) => x.status === "na").length,
    total: reportItems.length,
  }), [reportItems]);

  const filterItems = (items, fields) => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => fields.some((field) => String(item[field] || "").toLowerCase().includes(q)));
  };

  const internalBySection = [...INTERNAL_SECTIONS.map((section) => ({
    title: section.title,
    items: filterItems(currentProject.internalItems.filter((item) => item.section === section.title), ["label", "comments", "status"]),
  })), { title: "Custom Internal Questions", items: filterItems(currentProject.internalItems.filter((item) => item.custom && !INTERNAL_SECTIONS.some((s) => s.title === item.section)), ["label", "comments", "status"]) }].filter((s) => s.items.length);

  const exteriorBySection = [...EXTERIOR_SECTIONS.map((section) => ({
    title: section.title,
    items: filterItems(currentProject.exteriorItems.filter((item) => item.section === section.title), ["label", "comments", "status"]),
  })), { title: "Custom Exterior Questions", items: filterItems(currentProject.exteriorItems.filter((item) => item.custom && !EXTERIOR_SECTIONS.some((s) => s.title === item.section)), ["label", "comments", "status"]) }].filter((s) => s.items.length);

  const filteredRooms = filterItems(currentProject.roomItems, ["room", "comments", "status"]);

  const defectSummary = useMemo(() => {
    const mapDefect = (item, type) => ({ type, area: item.section || item.room || "-", title: item.label || item.room || "-", comments: item.comments || "", photos: item.photos?.length || 0, custom: item.custom });
    return [
      ...reportInternalItems.filter((i) => i.status === "no").map((i) => mapDefect(i, "Internal")),
      ...reportRoomItems.filter((i) => i.status === "no").map((i) => mapDefect(i, "Room")),
      ...reportExteriorItems.filter((i) => i.status === "no").map((i) => mapDefect(i, "Exterior")),
    ];
  }, [currentProject]);

  const exportWord = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${currentProject.projectName}</title><style>body{font-family:Arial}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:8px}th{background:#eee}</style></head><body><h1>${currentProject.companyName} - Inspection Report</h1><p><b>Project:</b> ${currentProject.projectName}</p><p><b>Property:</b> ${currentProject.propertyAddress || "-"}</p><h2>Checklist</h2><table><tr><th>Area</th><th>Check</th><th>Standard met</th><th>Comments</th><th>Type</th></tr>${reportItems.map((i) => `<tr><td>${i.section || i.room || ""}</td><td>${i.label || i.room || ""}</td><td>${i.status || "-"}</td><td>${i.comments || ""}</td><td>${i.custom ? "Custom" : "Official NHQB"}</td></tr>`).join("")}</table></body></html>`;
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${(currentProject.projectName || "Inspection_Report").replace(/[^\w\s-]/g, "").replace(/\s+/g, "_")}.doc`; a.click();
    URL.revokeObjectURL(url);
  };

  const getImageDimensions = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = () => resolve({ width: 800, height: 600 });
    img.src = src;
  });

  const normalizeImageForPdf = async (dataUrl) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });

  const createWatermarkForPdf = async (dataUrl, opacity = 0.12) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1240;
      canvas.height = 1754;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = Math.max(0.03, Math.min(Number(opacity) || 0.12, 0.45));
      const ratio = Math.min(canvas.width * 0.82 / img.width, canvas.height * 0.82 / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
      ctx.globalAlpha = 1;
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.onerror = () => resolve("");
    img.src = dataUrl;
  });


  const addFittedImage = async (doc, dataUrl, x, y, maxW, maxH) => {
    const safe = await normalizeImageForPdf(dataUrl);
    const dims = await getImageDimensions(safe);
    const ratio = Math.min(maxW / dims.width, maxH / dims.height);
    const w = dims.width * ratio, h = dims.height * ratio;
    doc.setFillColor(255,255,255); doc.rect(x, y, maxW, maxH, "F");
    doc.setDrawColor(220,220,220); doc.rect(x, y, maxW, maxH, "S");
    doc.addImage(safe, "JPEG", x + (maxW-w)/2, y + (maxH-h)/2, w, h);
  };

  const exportPremiumPdf = async () => {
    const doc = new jsPDF("p", "mm", "a4");

    let y = 30;
    let page = 1;

    const pageW = 210;
    const pageH = 297;
    const margin = 14;
    const contentW = 182;

    const navy = [7, 17, 31];
    const ink = [15, 23, 42];
    const muted = [71, 85, 105];
    const softMuted = [100, 116, 139];
    const gold = [212, 175, 55];
    const paleGold = [255, 248, 225];
    const line = [226, 232, 240];
    const softPanel = [248, 250, 252];
    const red = [153, 27, 27];
    const green = [22, 101, 52];
    const blueGrey = [100, 116, 139];

    const pdfWatermark =
      currentProject.pdfBackground && currentProject.pdfBackgroundImage
        ? await createWatermarkForPdf(currentProject.pdfBackgroundImage, 0.045)
        : "";

    const safeText = (value) =>
      String(value || "-")
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const drawBackground = () => {
      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, pageW, pageH, "F");

      if (pdfWatermark) {
        doc.addImage(pdfWatermark, "JPEG", 0, 0, pageW, pageH);
      }
    };

    const statusText = (status) => {
      if (status === "yes") return "YES";
      if (status === "no") return "NO";
      if (status === "na") return "N/A";
      return "-";
    };

    const statusColor = (status) => {
      if (status === "yes") return green;
      if (status === "no") return red;
      return blueGrey;
    };

    const fitLines = (text, maxWidth, maxLines) => {
      const lines = doc.splitTextToSize(safeText(text), maxWidth);
      if (lines.length <= maxLines) return lines;
      const trimmed = lines.slice(0, maxLines);
      trimmed[maxLines - 1] = `${trimmed[maxLines - 1].replace(/\.{3}$/g, "").slice(0, -3)}...`;
      return trimmed;
    };

    const drawHeader = async (title = "") => {
      drawBackground();

      doc.setFillColor(...navy);
      doc.rect(0, 0, pageW, 24, "F");
      doc.setFillColor(...gold);
      doc.rect(0, 0, pageW, 4, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(currentProject.companyName || "SNAG & SAVE", margin, 11);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      doc.text(title || currentProject.projectName || "Inspection Report", margin, 18);

      if (currentProject.headerLogo) {
        await addFittedImage(doc, currentProject.headerLogo, 172, 6, 24, 13);
      }

      y = 34;
    };

    const drawFooter = async () => {
      doc.setDrawColor(...gold);
      doc.setLineWidth(0.35);
      doc.line(margin, 282, 196, 282);

      if (currentProject.footerLogoLeft) {
        await addFittedImage(doc, currentProject.footerLogoLeft, 14, 284, 24, 9);
      }

      if (currentProject.footerLogoRight) {
        await addFittedImage(doc, currentProject.footerLogoRight, 172, 284, 24, 9);
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.2);
      doc.setTextColor(...softMuted);
      doc.text(`${currentProject.companyName || "SNAG & SAVE"} | ${currentProject.projectName || "Inspection Report"}`, 105, 288, { align: "center" });
      doc.setFont("helvetica", "bold");
      doc.text(`Page ${page}`, 105, 292, { align: "center" });
    };

    const newPage = async (title = "") => {
      await drawFooter();
      doc.addPage();
      page += 1;
      await drawHeader(title);
    };

    const ensure = async (height, title = "") => {
      if (y + height > 270) await newPage(title);
    };

    const sectionTitle = async (title, subtitle = "") => {
      await ensure(20, title);

      doc.setFillColor(...navy);
      doc.roundedRect(margin, y, contentW, subtitle ? 16 : 13, 3, 3, "F");
      doc.setFillColor(...gold);
      doc.rect(margin, y, 4, subtitle ? 16 : 13, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.text(title, margin + 8, y + 7);

      if (subtitle) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.2);
        doc.setTextColor(226, 232, 240);
        doc.text(subtitle, margin + 8, y + 12.5);
      }

      y += subtitle ? 22 : 19;
    };

    const metricCard = (label, value, x, cy, w, h = 22) => {
      doc.setDrawColor(...line);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(x, cy, w, h, 4, 4, "FD");
      doc.setFillColor(...paleGold);
      doc.roundedRect(x + 2, cy + 2, w - 4, 7, 2, 2, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.8);
      doc.setTextColor(...muted);
      doc.text(String(label).toUpperCase(), x + 4, cy + 6.8);

      doc.setFontSize(14);
      doc.setTextColor(...ink);
      doc.text(String(value ?? "-"), x + 4, cy + 17.2);
    };

    const labelValue = async (label, value) => {
      const clean = safeText(value);
      const lines = doc.splitTextToSize(clean, 130);
      await ensure(Math.max(8, lines.length * 4.5 + 2));

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(...muted);
      doc.text(`${label}:`, margin, y);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(...ink);
      doc.text(lines, margin + 48, y);
      y += Math.max(7, lines.length * 4.7 + 1);
    };

    const paragraph = async (text, size = 8.7) => {
      const lines = doc.splitTextToSize(safeText(text), contentW);
      await ensure(lines.length * 4.8 + 8);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(size);
      doc.setTextColor(...ink);
      doc.text(lines, margin, y);
      y += lines.length * 4.8 + 7;
    };

    const statusPill = (status, x, cy, w = 28, h = 8) => {
      doc.setFillColor(...statusColor(status));
      doc.roundedRect(x, cy, w, h, 2, 2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.2);
      doc.setTextColor(255, 255, 255);
      doc.text(statusText(status), x + w / 2, cy + 5.5, { align: "center" });
    };

    const drawChecklistItem = async (item, heading) => {
      const itemTitle = item.label || item.room || "-";
      const area = item.section || item.room || "Checklist";
      const titleLines = doc.splitTextToSize(`${safeText(area)} — ${safeText(itemTitle)}`, 162);
      const commentLines = doc.splitTextToSize(`Comments: ${safeText(item.comments)}`, 162);
      const titleHeight = titleLines.length * 4.4;
      const commentHeight = Math.min(commentLines.length, 6) * 4.3;
      const cardH = Math.max(50, 24 + titleHeight + commentHeight);

      await ensure(cardH + 8, heading);

      doc.setDrawColor(218, 226, 237);
      doc.setLineWidth(0.35);
      doc.roundedRect(margin, y, contentW, cardH, 3, 3, "S");

      doc.setFillColor(...paleGold);
      doc.roundedRect(margin + 4, y + 4, contentW - 8, 8 + titleHeight, 2, 2, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.8);
      doc.setTextColor(...ink);
      doc.text(titleLines, margin + 8, y + 9.2);

      const statusY = y + 14 + titleHeight;
      doc.setDrawColor(232, 238, 247);
      doc.setFillColor(252, 253, 255);
      doc.roundedRect(margin + 4, statusY, contentW - 8, 11, 2, 2, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.6);
      doc.setTextColor(...ink);
      doc.text("STANDARD MET:", margin + 8, statusY + 7.2);
      statusPill(item.status, margin + 48, statusY + 1.7, 28, 7.5);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.4);
      doc.setTextColor(...muted);
      doc.text(commentLines.slice(0, 6), margin + 8, statusY + 20);

      y += cardH + 6;

      if (item.photos?.length) {
        const photoW = 58;
        const photoH = 39;
        for (let p = 0; p < item.photos.length; p += 3) {
          const row = item.photos.slice(p, p + 3);
          await ensure(photoH + 10, heading);
          for (let j = 0; j < row.length; j++) {
            await addFittedImage(doc, row[j].dataUrl, margin + j * 62, y, photoW, photoH);
          }
          y += photoH + 8;
        }
      }
    };

    /* COVER */
    doc.setFillColor(...navy);
    doc.rect(0, 0, pageW, pageH, "F");
    doc.setFillColor(...gold);
    doc.rect(0, 0, pageW, 7, "F");

    if (currentProject.coverPhoto) {
      await addFittedImage(doc, currentProject.coverPhoto, 0, 7, pageW, 112);
    } else if (pdfWatermark) {
      doc.addImage(pdfWatermark, "JPEG", 0, 7, pageW, 112);
    } else {
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 7, pageW, 112, "F");
      doc.setTextColor(...gold);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("SNAG & SAVE", 18, 58);
    }

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(12, 132, 186, 104, 5, 5, "F");
    doc.setFillColor(...gold);
    doc.rect(12, 132, 5, 104, "F");

    const coverTitle = currentProject.reportTitle || "INSPECTION REPORT";
    const coverSubtitle = currentProject.reportSubtitle || "INSPECT • IDENTIFY • RESOLVE";

    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(coverTitle.length > 32 ? 17 : 23);
    const coverTitleLines = doc.splitTextToSize(safeText(coverTitle), 160);
    doc.text(coverTitleLines, 22, 155);

    let coverY = 155 + coverTitleLines.length * 8;

    doc.setFontSize(10.5);
    doc.setTextColor(...gold);
    doc.text(doc.splitTextToSize(safeText(coverSubtitle), 160), 22, coverY + 5);
    coverY += 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13.5);
    doc.setTextColor(...ink);
    doc.text(fitLines(currentProject.projectName || "Inspection Project", 160, 2), 22, coverY);
    coverY += 17;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.3);
    doc.setTextColor(...muted);
    doc.text(`Company: ${currentProject.companyName || "-"}`, 22, coverY);
    doc.text(`Client: ${currentProject.clientName || "-"}`, 22, coverY + 8);
    doc.text(`Property: ${currentProject.propertyAddress || "-"}`, 22, coverY + 16);
    doc.text(`Inspection date: ${currentProject.inspectionDate || "-"}`, 22, coverY + 24);
    doc.text(`Inspector: ${currentProject.inspectorName || "-"}`, 22, coverY + 32);

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(8);
    doc.text("Professional pre-completion inspection report", 105, 282, { align: "center" });
    doc.text("Generated by SNAG & SAVE Inspection Suite", 105, 288, { align: "center" });

    /* EXECUTIVE SUMMARY */
    doc.addPage();
    page += 1;
    await drawHeader("Executive Summary");
    await sectionTitle("Executive Summary", "NHQB-style overview, inspection metrics and project details");

    const cardY = y;
    metricCard("YES", stats.yes, margin, cardY, 40);
    metricCard("NO", stats.no, margin + 47, cardY, 40);
    metricCard("N/A", stats.na, margin + 94, cardY, 40);
    metricCard("DEFECTS", defectSummary.length, margin + 141, cardY, 41);
    y += 31;

    metricCard("Official NHQB", stats.official, margin, y, 55);
    metricCard("Custom", stats.custom, margin + 63, y, 55);
    metricCard("Photos", stats.photos, margin + 126, y, 56);
    y += 34;

    await sectionTitle("Inspection Information");
    await labelValue("Inspector", currentProject.inspectorName);
    await labelValue("Association", currentProject.inspectorAssociation);
    await labelValue("Contact", currentProject.inspectorContact);
    await labelValue("Developer", currentProject.developerName);
    await labelValue("Plot number", currentProject.plotNumber);
    await labelValue("Property address", currentProject.propertyAddress);

    await sectionTitle("Property Description");
    await paragraph(currentProject.propertyDescription || "No property description provided.");

    if (currentProject.inspectionLimitations) {
      await sectionTitle("Inspection Limitations");
      await paragraph(currentProject.inspectionLimitations);
    }

    /* DEFECT SUMMARY */
    if (currentProject.showDefectSummaryInPdf !== false) {
      await newPage("Defect Summary");
      await sectionTitle("Defect Summary", "Items marked as NO requiring attention");

      if (!defectSummary.length) {
        await ensure(24, "Defect Summary");
        doc.setFillColor(240, 253, 244);
        doc.setDrawColor(187, 247, 208);
        doc.roundedRect(margin, y, contentW, 22, 3, 3, "FD");
        doc.setTextColor(...green);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.text("No defects marked as NO.", margin + 6, y + 13);
        y += 30;
      }

      for (let i = 0; i < defectSummary.length; i++) {
        const defect = defectSummary[i];
        const titleLines = doc.splitTextToSize(safeText(defect.title), 132);
        const h = Math.max(28, 18 + Math.min(titleLines.length, 3) * 4.5);
        await ensure(h + 7, "Defect Summary");

        doc.setDrawColor(...line);
        doc.roundedRect(margin, y, contentW, h, 3, 3, "S");
        doc.setFillColor(...red);
        doc.roundedRect(margin + 5, y + 5, 24, 9, 2, 2, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7);
        doc.text(`NO.${i + 1}`, margin + 17, y + 11.2, { align: "center" });

        doc.setTextColor(...ink);
        doc.setFontSize(8.3);
        doc.text(titleLines.slice(0, 3), margin + 34, y + 8);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.2);
        doc.setTextColor(...softMuted);
        doc.text(`${defect.type} | ${defect.area} | Photos: ${defect.photos}${defect.custom ? " | Custom" : ""}`, margin + 34, y + h - 6);

        y += h + 7;
      }
    }

    const writeItems = async (heading, items) => {
      await newPage(heading);
      await sectionTitle(heading, "Detailed checklist items and supporting evidence");

      for (const item of items) {
        await drawChecklistItem(item, heading);
      }
    };

    await writeItems("Internal Requirements", reportInternalItems);
    await writeItems("Room By Room Inspection", reportRoomItems);
    await writeItems("Exterior Requirements", reportExteriorItems);

    /* SIGNATURES */
    await newPage("Signatures");
    await sectionTitle("Signatures", "Inspector and client acknowledgement");

    const signatureBox = async (label, name, signature) => {
      await ensure(58, "Signatures");
      doc.setDrawColor(...line);
      doc.roundedRect(margin, y, contentW, 54, 3, 3, "S");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(...ink);
      doc.text(`${label}: ${name || "-"}`, margin + 6, y + 10);
      if (signature) {
        await addFittedImage(doc, signature, margin + 6, y + 17, 70, 25);
      } else {
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...softMuted);
        doc.text("Signature not provided", margin + 6, y + 31);
      }
      y += 64;
    };

    await signatureBox("Inspector", currentProject.inspectorName, currentProject.inspectorSignature);
    await signatureBox("Client", currentProject.clientName, currentProject.clientSignature);

    if (currentProject.otherNotes) {
      await sectionTitle("Other Notes");
      await paragraph(currentProject.otherNotes);
    }

    await drawFooter();

    doc.save(`${(currentProject.projectName || "SNAG_SAVE_Inspection_Report").replace(/[^\w\s-]/g, "").replace(/\s+/g, "_")}.pdf`);
  };

  if (!currentProject) return null;

  return (
    <div className="pro-layout">
      <aside className="pro-sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">S&S</div>
          <div>
            <div className="sidebar-title">SNAG & SAVE</div>
            <div className="sidebar-subtitle">Inspection Suite</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={activeSection === item.id ? "active" : ""}
              onClick={() => scrollToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="zoom-controls">
            <div className="zoom-label">Workspace zoom</div>
            <div className="zoom-buttons">
              <button type="button" className={zoomLevel === 90 ? "active" : ""} onClick={() => setZoomLevel(90)}>90%</button>
              <button type="button" className={zoomLevel === 100 ? "active" : ""} onClick={() => setZoomLevel(100)}>100%</button>
              <button type="button" className={zoomLevel === 110 ? "active" : ""} onClick={() => setZoomLevel(110)}>110%</button>
            </div>
          </div>
          <div className="sidebar-version">Version {appVersion || "dev"}</div>
          <button type="button" onClick={checkForUpdatesNow}>Check update</button>
        </div>
      </aside>

      <main className={`pro-main zoom-${zoomLevel}`}>
      <input ref={importFileRef} type="file" accept=".json,application/json" style={{ display: "none" }} onChange={(e) => importJsonBackup(e.target.files?.[0])} />

      <div id="overview" className="hero">
        <div className="hero-topline" />
        <div className="hero-content">
          <div>
            <div className="eyebrow">NHQB HOUSE CHECKLIST - VERSION 2 MARCH 2026</div>
            <h1>{currentProject.projectName}</h1>
            <p>Official uploaded NHQB checklist is locked. Add extra SNAG&SAVE custom questions where required.</p>
          </div>
          <div className="hero-actions">
            <button onClick={createProject}>New project</button><button onClick={duplicateProject}>Duplicate</button><button onClick={deleteCurrentProject}>Delete</button>
            <button onClick={exportJsonBackup}>Backup JSON</button><button onClick={() => importFileRef.current?.click()}>Import JSON</button><button onClick={exportWord}>Export Word</button>
            <button onClick={checkForUpdatesNow} className="update-btn">Check update</button><button onClick={showAboutVersion} className="about-btn">About version</button>
            <button onClick={exportPremiumPdf} className="primary">Export Premium PDF</button>
          </div>
          <div className="update-panel">
            <div>
              <div className="update-label">Software update</div>
              <div className="update-status">{updateStatus}</div>
            </div>
            {updateProgress !== null && updateProgress < 100 && (
              <div className="update-progress"><div style={{ width: `${updateProgress}%` }} /></div>
            )}
            {updateDownloaded && <button className="primary" onClick={installDownloadedUpdate}>Restart & install</button>}
          </div>
        </div>
      </div>

      <section id="projects" className="card">
        <h2>Projects</h2>
        <div className="form-grid">
          <div className="field"><label>Select project</label><select value={store.currentProjectId} onChange={(e) => setStore((prev) => ({ ...prev, currentProjectId: e.target.value }))}>{store.projects.map((p) => <option key={p.id} value={p.id}>{p.projectName}</option>)}</select></div>
          <Field label="Project name" value={currentProject.projectName} onChange={(v) => updateProject({ projectName: v })} />
          <div className="field"><label>Last saved</label><input value={currentProject.savedAt ? new Date(currentProject.savedAt).toLocaleString() : "-"} readOnly /></div>
        </div>
      </section>

      <div className="stats-grid">
        <StatCard label="YES" value={stats.yes} /><StatCard label="NO" value={stats.no} /><StatCard label="N/A" value={stats.na} /><StatCard label="Unanswered" value={stats.unanswered} />
        <StatCard label="Photos" value={stats.photos} /><StatCard label="Official NHQB" value={stats.official} /><StatCard label="Custom" value={stats.custom} /><StatCard label="Total checks" value={stats.total} />
      </div>

      <section id="report-selection" className="card">
        <h2>Report selection</h2>
        <p className="helper-text">Use show/hide to control report output. Official NHQB questions are locked. Custom questions are separate additional checks.</p>
        <div className="report-actions">
          <button onClick={() => setAllIncludeInReport("internalItems", true)}>Show all internal</button><button onClick={() => setAllIncludeInReport("internalItems", false)}>Hide all internal</button>
          <button onClick={() => setAllIncludeInReport("roomItems", true)}>Show all rooms</button><button onClick={() => setAllIncludeInReport("roomItems", false)}>Hide all rooms</button>
          <button onClick={() => setAllIncludeInReport("exteriorItems", true)}>Show all exterior</button><button onClick={() => setAllIncludeInReport("exteriorItems", false)}>Hide all exterior</button>
        </div>
        <div className="report-actions">
          <button className="primary" onClick={() => addCustomQuestion("internalItems", "Custom")}>Add manual internal question</button>
          <button className="primary" onClick={() => addCustomQuestion("roomItems")}>Add manual room / area</button>
          <button className="primary" onClick={() => addCustomQuestion("exteriorItems", "Custom")}>Add manual exterior question</button>
        </div>
        <div className="stats-grid compact">
          <StatCard label="Report YES" value={reportStats.yes} /><StatCard label="Report NO" value={reportStats.no} /><StatCard label="Report N/A" value={reportStats.na} /><StatCard label="Report total" value={reportStats.total} />
        </div>
      </section>

      <section id="settings" className="card">
        <div className="settings-header"><div><h2>Settings</h2><p className="helper-text">Cover photo, logos and PDF options are stored per project.</p></div><button className="toggle-btn" onClick={() => setShowBrandingSettings((p) => !p)}>{showBrandingSettings ? "Hide settings" : "Show settings"}</button></div>
        {showBrandingSettings && (
          <>
            <div className="form-grid">
              <Field label="PDF cover title" value={currentProject.reportTitle} onChange={(v) => updateProject({ reportTitle: v })} />
              <Field label="PDF cover subtitle" value={currentProject.reportSubtitle} onChange={(v) => updateProject({ reportSubtitle: v })} />
              <div className="field"><label>Cover photo</label><input type="file" accept="image/*" onChange={(e) => setSingleImage("coverPhoto", e.target.files)} /></div>
              <div className="field"><label>Header logo</label><input type="file" accept="image/*" onChange={(e) => setSingleImage("headerLogo", e.target.files)} /></div>
              <div className="field"><label>Footer logo left</label><input type="file" accept="image/*" onChange={(e) => setSingleImage("footerLogoLeft", e.target.files)} /></div>
              <div className="field"><label>Footer logo right</label><input type="file" accept="image/*" onChange={(e) => setSingleImage("footerLogoRight", e.target.files)} /></div>
              <div className="field"><label>PDF background image / watermark</label><input type="file" accept="image/*" onChange={(e) => setSingleImage("pdfBackgroundImage", e.target.files)} /></div>
              <div className="field"><label>PDF background</label><select value={currentProject.pdfBackground ? "on" : "off"} onChange={(e) => updateProject({ pdfBackground: e.target.value === "on" })}><option value="on">ON (show watermark)</option><option value="off">OFF (plain white)</option></select></div>
              <div className="field"><label>Background transparency</label><select value={String(currentProject.pdfBackgroundOpacity || 0.12)} onChange={(e) => updateProject({ pdfBackgroundOpacity: Number(e.target.value) })}><option value="0.06">Very light</option><option value="0.12">Light</option><option value="0.20">Medium</option><option value="0.30">Strong</option></select></div>
              <div className="field"><label>Defect Summary in PDF</label><select value={currentProject.showDefectSummaryInPdf !== false ? "on" : "off"} onChange={(e) => updateProject({ showDefectSummaryInPdf: e.target.value === "on" })}><option value="on">ON (show page)</option><option value="off">OFF (hide page)</option></select></div>
            </div>

            <div className="logo-preview-row">
              <div className="logo-preview-card large"><div className="logo-preview-title">Cover photo</div>{currentProject.coverPhoto ? <img src={currentProject.coverPhoto} className="logo-preview-image" /> : <div className="logo-preview-empty">No image selected</div>}</div>
              <div className="logo-preview-card"><div className="logo-preview-title">Header logo</div>{currentProject.headerLogo ? <img src={currentProject.headerLogo} className="logo-preview-image" /> : <div className="logo-preview-empty">No image selected</div>}</div>
              <div className="logo-preview-card"><div className="logo-preview-title">Footer left</div>{currentProject.footerLogoLeft ? <img src={currentProject.footerLogoLeft} className="logo-preview-image" /> : <div className="logo-preview-empty">No image selected</div>}</div>
              <div className="logo-preview-card"><div className="logo-preview-title">Footer right</div>{currentProject.footerLogoRight ? <img src={currentProject.footerLogoRight} className="logo-preview-image" /> : <div className="logo-preview-empty">No image selected</div>}</div>
              <div className="logo-preview-card"><div className="logo-preview-title">PDF background</div>{currentProject.pdfBackgroundImage ? <img src={currentProject.pdfBackgroundImage} className="logo-preview-image" /> : <div className="logo-preview-empty">No image selected</div>}</div>
            </div>
          </>
        )}
      </section>

      <section id="inspection-details" className="card">
        <h2>Inspection details</h2>
        <div className="form-grid">
          <Field label="Company name" value={currentProject.companyName} onChange={(v) => updateProject({ companyName: v })} />
          <Field label="Inspector name" value={currentProject.inspectorName} onChange={(v) => updateProject({ inspectorName: v })} />
          <Field label="Professional association" value={currentProject.inspectorAssociation} onChange={(v) => updateProject({ inspectorAssociation: v })} />
          <Field label="Inspector contact details" value={currentProject.inspectorContact} onChange={(v) => updateProject({ inspectorContact: v })} />
          <Field label="Client name" value={currentProject.clientName} onChange={(v) => updateProject({ clientName: v })} />
          <Field label="Developer" value={currentProject.developerName} onChange={(v) => updateProject({ developerName: v })} />
          <Field label="Plot number" value={currentProject.plotNumber} onChange={(v) => updateProject({ plotNumber: v })} />
          <Field type="date" label="Inspection date" value={currentProject.inspectionDate} onChange={(v) => updateProject({ inspectionDate: v })} />
          <Field label="Property address" value={currentProject.propertyAddress} onChange={(v) => updateProject({ propertyAddress: v })} full />
          <TextAreaField label="Property description" value={currentProject.propertyDescription} onChange={(v) => updateProject({ propertyDescription: v })} />
          <TextAreaField label="Inspection limitations" value={currentProject.inspectionLimitations} onChange={(v) => updateProject({ inspectionLimitations: v })} />
        </div>
      </section>

      <section id="search" className="card"><h2>Search checklist</h2><input className="search-box" placeholder="Search checks, rooms, comments..." value={search} onChange={(e) => setSearch(e.target.value)} /></section>

      <section id="defects" className="card"><h2>Defect summary page</h2>{defectSummary.length === 0 ? <div className="empty-state">No defects marked as NO.</div> : <div className="defect-summary-list">{defectSummary.map((d, i) => <div key={i} className="defect-summary-card"><div className="defect-summary-top"><span className="small-tag">{d.type}</span><span className="small-tag">{d.area}</span>{d.custom && <span className="small-tag">Custom</span>}</div><div className="check-title">{d.title}</div><div className="status-line">Photos attached: <strong>{d.photos}</strong></div><div className="comment-box readonly-box">{d.comments || "No comments added."}</div></div>)}</div>}</section>

      <section id="internal" className="card"><div className="section-title-row"><h2>Internal requirements</h2><button className="primary small-primary" onClick={() => addCustomQuestion("internalItems", "Custom")}>Add manual internal question</button></div>{internalBySection.map((s) => <ChecklistSection key={s.title} title={s.title} items={s.items} collection="internalItems" updateItem={updateProjectItem} addPhotos={addPhotos} removePhoto={removePhoto} renameCustom={renameCustom} deleteCustom={deleteCustom} />)}</section>

      <section id="rooms" className="card"><div className="section-title-row"><div><h2>Room by room inspection</h2><p className="helper-text">Official rooms are locked. Add custom areas/rooms if required.</p></div><button className="primary small-primary" onClick={() => addCustomQuestion("roomItems")}>Add manual room / area</button></div><div className="room-grid">{filteredRooms.map((room) => <ChecklistCard key={room.id} item={room} title={room.room} collection="roomItems" updateItem={updateProjectItem} addPhotos={addPhotos} removePhoto={removePhoto} renameCustom={renameCustom} deleteCustom={deleteCustom} />)}</div></section>

      <section id="exterior" className="card"><div className="section-title-row"><h2>Exterior requirements</h2><button className="primary small-primary" onClick={() => addCustomQuestion("exteriorItems", "Custom")}>Add manual exterior question</button></div>{exteriorBySection.map((s) => <ChecklistSection key={s.title} title={s.title} items={s.items} collection="exteriorItems" updateItem={updateProjectItem} addPhotos={addPhotos} removePhoto={removePhoto} renameCustom={renameCustom} deleteCustom={deleteCustom} />)}</section>

      <section id="signatures" className="card"><h2>Signatures</h2><div className="signature-grid"><SignaturePad title="Inspector signature" value={currentProject.inspectorSignature} onChange={(v) => updateProject({ inspectorSignature: v })} /><SignaturePad title="Client signature" value={currentProject.clientSignature} onChange={(v) => updateProject({ clientSignature: v })} /></div></section>
      <section id="notes" className="card"><h2>Other notes</h2><textarea className="notes-box" value={currentProject.otherNotes || ""} onChange={(e) => updateProject({ otherNotes: e.target.value })} placeholder="Additional notes / actions required." /></section>

      </main>

      <div className="version-badge">SNAG & SAVE v{appVersion || "dev"}</div>

      {showAboutModal && (
        <div className="modal-backdrop" onClick={() => setShowAboutModal(false)}>
          <div className="about-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowAboutModal(false)}>×</button>
            <div className="about-logo-wrap">
              <div className="about-logo-mark">S&S</div>
            </div>
            <div className="about-kicker">Commercial Inspection Software</div>
            <h2>SNAG & SAVE Inspection Suite</h2>
            <p className="about-version">Version {appVersion || "development"}</p>
            <p>
              Professional NHQB-style pre-completion inspection reporting software with branded PDF export,
              project backup, signatures, photos, and automatic updates.
            </p>
            <div className="about-grid">
              <div><strong>Company</strong><span>SNAG & SAVE</span></div>
              <div><strong>Update status</strong><span>{updateStatus}</span></div>
              <div><strong>Checklist</strong><span>NHQB House v2 March 2026</span></div>
              <div><strong>Build</strong><span>Windows Desktop</span></div>
            </div>
            <div className="about-actions">
              <button onClick={checkForUpdatesNow}>Check for updates</button>
              {updateDownloaded && <button className="primary" onClick={installDownloadedUpdate}>Restart & install</button>}
              <button className="primary" onClick={() => setShowAboutModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
