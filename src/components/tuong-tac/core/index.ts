/**
 * Thư viện thành phần tương tác dùng lại được.
 * Xem tài liệu: docs/thanh-phan-tuong-tac.md và trang /thanh-phan/ khi chạy web.
 */
export { Plot, usePlot, type PlotProps } from './Plot';
export { FunctionGraph, Point, Segment, Line, HBand, VBand, Polygon, Label, Arrow } from './shapes';
export { DraggablePoint, clamp } from './DraggablePoint';
export { Slider, Select, Toggle, NumberInput, Demo } from './controls';
export { usePlayer, type PlayerState } from './usePlayer';
export { PlayerControls } from './PlayerControls';
export { makeScale, niceStep, ticks, type Scale } from './scale';
export { Tex } from './Tex';
export { BanPhimKyHieu, chenTaiConTro, KY_HIEU, BO_KY_HIEU, type KyHieu, type BanPhimKyHieuProps } from './BanPhimKyHieu';
export { useHopLeGanNhat, useGiuChieuCao, KhungCho, KetQuaCho } from './GiuHinh';
export { useIdTT } from './useIdTT';
