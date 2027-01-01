"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
// @partilhamais/shared — engine de cálculo compartilhado entre backend e frontend.
// Fonte ÚNICA da lógica de partilha, ITCD e honorários (evita a divergência FE/BE — bug B7).
__exportStar(require("./services/successionCore"), exports);
__exportStar(require("./services/itcdStrategies"), exports);
__exportStar(require("./services/multaEJuros"), exports);
__exportStar(require("./services/notaryFeeEngine"), exports);
__exportStar(require("./services/fiscalUnitsApi"), exports);
__exportStar(require("./services/partilha"), exports);
__exportStar(require("./utils/formatters"), exports);
__exportStar(require("./utils/money"), exports);
__exportStar(require("./types"), exports);
