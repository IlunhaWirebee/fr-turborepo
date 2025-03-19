export const useEstimateFreightClass = () => {
  const tmsCalculatorService = (function () {
    function CalculateCubicFeet(n, t, i, r, u) {
      let f = i * r * u;
      t = t || 1;
      n = n == null ? '' : n;
      switch (n.toString()) {
        case '0':
        case 'in':
        case 'Inch':
          f /= 1728;
          break;
        case '1':
        case 'cm':
        case 'Centimeter':
          f /= 28316.846592;
          break;
        case '2':
        case 'ft':
        case 'Foot':
          break;
        case '3':
        case 'm':
        case 'Meter':
          f /= 0.028316846592;
          break;
        default:
          f = 0;
      }
      return (f = f || 0), f * t;
    }

    function CalculateCubicMeters(n, t, i, r, u) {
      let f = i * r * u;
      t = t || 1;
      n = n == null ? '' : n;
      switch (n.toString()) {
        case '0':
        case 'in':
        case 'Inch':
          f = f / 61023.7;
          break;
        case '1':
        case 'cm':
        case 'Centimeter':
          f = f / 1e6;
          break;
        case '2':
        case 'ft':
        case 'Foot':
          f = f / 35.3147;
          break;
        case '3':
        case 'm':
        case 'Meter':
          break;
        default:
          f = 0;
      }
      return (f = f || 0), Math.round(f * t * 10) / 10;
    }

    function ConvertToInches(n, t) {
      switch (n.toString()) {
        case '0':
        case 'in':
        case 'Inch':
          t = t;
          break;
        case '2':
        case 'ft':
        case 'Foot':
          t = t * 12;
          break;
        case '1':
        case 'cm':
        case 'Centimeter':
          t = t * 0.39370078740157483;
          break;
        case '3':
        case 'm':
        case 'Meter':
          t = t * 39.370078740157481;
          break;
        default:
          return null;
      }
      return t || 0;
    }

    function ConvertToCentimeters(n, t) {
      switch (n.toString()) {
        case '0':
        case 'in':
        case 'Inch':
          t = t * 2.54;
          break;
        case '2':
        case 'ft':
        case 'Foot':
          t = t * 30.48;
          break;
        case '1':
        case 'cm':
        case 'Centimeter':
          t = t;
          break;
        case '3':
        case 'm':
        case 'Meter':
          t = t / 100;
          break;
        default:
          return null;
      }
      return Math.round(t) || 0;
    }

    function ConvertToFeet(n, t) {
      switch (n.toString()) {
        case '0':
        case 'in':
        case 'Inch':
          t = t / 12;
          break;
        case '2':
        case 'ft':
        case 'Foot':
          t = t;
          break;
        case '1':
        case 'cm':
        case 'Centimeter':
          t = t * 0.0328083989501312;
          break;
        case '3':
        case 'm':
        case 'Meter':
          t = t * 3.280839895013123;
          break;
        default:
          return null;
      }
      return Math.round(t * 10) / 10 || 0;
    }

    function ConvertToPounds(n, t) {
      switch (n.toString()) {
        case 'lbs':
        case '0':
          t = t;
          break;
        case 'kg':
        case '1':
          t = t * 2.2046226218487761;
          break;
        default:
          return null;
      }
      return Math.round(t * 10) / 10 || 0;
    }

    function ConvertToKilograms(n, t) {
      switch (n.toString()) {
        case 'lbs':
        case '0':
          t = t * 0.45359236999999991;
          break;
        case 'kg':
        case '1':
          t = t;
          break;
        default:
          return null;
      }
      return Math.round(t * 10) / 10 || 0;
    }

    function ConvertToCubicFeet(n, t) {
      switch (n.toString()) {
        case '0':
        case 'in':
        case 'Inch':
          t = t / 1728;
          break;
        case '2':
        case 'ft':
        case 'Foot':
          t = t;
          break;
        case '1':
        case 'cm':
        case 'Centimeter':
          t = t / 28316.846592;
          break;
        case '3':
        case 'm':
        case 'Meter':
          t = t / 0.028316846592;
          break;
        default:
          return null;
      }
      return t || 0;
    }

    function CalculatePCF(n, t, i, u, f, e, o) {
      let s = CalculateCubicFeetFromCubicMeters(n, t, i, u, f, e, o);

      if (s < Infinity) {
        if (50 <= s) return 50;
        if (35 <= s) return 55;
        if (30 <= s) return 60;
        if (22.5 <= s) return 65;
        if (15 <= s) return 70;
        if (13.5 <= s) return 77.5;
        if (12 <= s) return 85;
        if (10.5 <= s) return 92.5;
        if (9 <= s) return 100;
        if (8 <= s) return 110;
        if (7 <= s) return 125;
        if (6 <= s) return 150;
        if (5 <= s) return 175;
        if (4 <= s) return 200;
        if (3 <= s) return 250;
        if (2 <= s) return 300;
        if (1 <= s) return 400;
      }
      return 500;
    }

    function CalculateCubicFeetFromCubicMeters(r, u, f, e, o, s, h) {
      let c = h,
        a;
      c <= 0 && (c = 1);
      let v = ConvertToInches(r, f) || 0,
        y = ConvertToInches(r, e) || 0,
        p = ConvertToInches(r, o) || 0,
        w = ConvertToPounds(u, s) || 0,
        b = v * y * p * c,
        l = ConvertToCubicFeet('in', b) || 0;
      return l > 0 ? ((a = (w * c) / l), a) : 0;
    }

    return {
      CalculateCubicFeet: CalculateCubicFeet,
      CalculateCubicMeters: CalculateCubicMeters,
      CalculateFreightClass: CalculatePCF,
      ConvertToInches: ConvertToInches,
      ConvertToCentimeters: ConvertToCentimeters,
      ConvertToKilograms: ConvertToKilograms,
      ConvertToPounds: ConvertToPounds,
      CalculateCubicFeetFromCubicMeters: CalculateCubicFeetFromCubicMeters,
      CalculatePCF: CalculatePCF,
      ConvertToCubicFeet: ConvertToCubicFeet,
    };
  })();
  return { tmsCalculatorService };
};
