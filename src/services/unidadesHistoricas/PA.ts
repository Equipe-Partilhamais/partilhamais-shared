import type { FiscalUnitVigencia } from '../fiscalUnitsApi';

const upfPa = (ano: number, value: number, source: string): FiscalUnitVigencia => ({
    vigenciaInicio: `${ano}-01-01`,
    vigenciaFim: `${ano}-12-31`,
    value,
    source,
    conferida: false,
});

// A lei só usa a UPF-PA nas faixas desde 01/01/2020 (Lei/PA nº 8.868/2019).
export const PA: FiscalUnitVigencia[] = [
    upfPa(2020, 3.5751, 'Portaria SEFA/PA nº 1.769, de 18/12/2019, DOE/PA de 19/12/2019 (ioepa.com.br)'),
    upfPa(2021, 3.7292, 'Portaria SEFA/PA nº 848, de 23/12/2020, DOE/PA de 28/12/2020 (sedeme.pa.gov.br)'),
    upfPa(2022, 4.1297, 'Portaria SEFA/PA nº 847, de 13/12/2021, DOE/PA de 14/12/2021 (sedeme.pa.gov.br)'),
    upfPa(2023, 4.3734, 'Portaria SEFA/PA nº 726, de 16/12/2022, DOE/PA de 19/12/2022 (ioepa.com.br)'),
    upfPa(2024, 4.5782, 'Portaria SEFA/PA nº 977, de 19/12/2023, DOE/PA de 20/12/2023 (sedeme.pa.gov.br)'),
];
