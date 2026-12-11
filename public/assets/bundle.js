(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // netlify/functions/lib/conversion.js
  var require_conversion = __commonJS({
    "netlify/functions/lib/conversion.js"(exports, module) {
      var DEFAULT_FACTOR = 0.72;
      function conversionFactor(override) {
        var _a;
        const v = Number((_a = override != null ? override : process.env.CONVERSION_FACTOR) != null ? _a : DEFAULT_FACTOR);
        return Number.isFinite(v) && v > 0 ? v : DEFAULT_FACTOR;
      }
      function toConcentration(rawCount, factor) {
        const n = Number(rawCount);
        if (!Number.isFinite(n)) return null;
        return n * conversionFactor(factor);
      }
      function toRawCount(concentration, factor) {
        const n = Number(concentration);
        if (!Number.isFinite(n)) return null;
        return n / conversionFactor(factor);
      }
      function methodLabel(sourceName, factor) {
        return `${sourceName}, converted count = raw x ${conversionFactor(factor)}`;
      }
      module.exports = { DEFAULT_FACTOR, conversionFactor, toConcentration, toRawCount, methodLabel };
    }
  });

  // netlify/functions/lib/grid-schema.json
  var require_grid_schema = __commonJS({
    "netlify/functions/lib/grid-schema.json"(exports, module) {
      module.exports = {
        generatedFrom: "SAPNETPollenCountProspective_DataDictionary_2026-11-01.csv",
        generatedAt: "2026-11-01T11:36:37.331Z",
        note: "Field map for the weekly_pollen_count_grid instrument. Regenerate with scripts/build-grid-map.mjs if the REDCap dictionary changes.",
        instrument: "weekly_pollen_count_grid",
        instrumentFactor: 0.72,
        dimensions: {
          rows: 50,
          days: 7
        },
        header: {
          site: "wk_site",
          weekNumber: "wk_weeknumber",
          startDate: "wk_startdate",
          notes: "wk_notes",
          capturedBy: "wk_capturedby",
          dateCaptured: "wk_datecaptured",
          qcBy: "wk_qcby",
          qcDate: "wk_qcdate"
        },
        siteChoices: {
          "1": "Cape Town",
          "2": "Bloemfontein",
          "3": "Durban",
          "4": "George",
          "5": "Gqeberha",
          "6": "JHB Central",
          "7": "Kimberley",
          "8": "Pretoria"
        },
        categoryChoices: {
          "1": "Fungal Spores",
          "2": "Grass",
          "3": "Trees",
          "4": "Weeds"
        },
        noSampleChoices: {
          "1": "Trap or equipment failure",
          "2": "Power outage",
          "3": "Slide damaged or lost",
          "4": "No staff available",
          "5": "Slide not yet read",
          "6": "Other (see notes)"
        },
        categoryTaxonField: {
          "1": "wk_fung",
          "2": "wk_grass",
          "3": "wk_tree",
          "4": "wk_weed"
        },
        categoryKey: {
          "1": "fungal",
          "2": "grass",
          "3": "tree",
          "4": "weed"
        },
        days: [
          {
            n: 1,
            date: "wk_startdate",
            sampled: "wk_d1_sampled",
            noSampleReason: "wk_d1_nosample"
          },
          {
            n: 2,
            date: "wk_date2",
            sampled: "wk_d2_sampled",
            noSampleReason: "wk_d2_nosample"
          },
          {
            n: 3,
            date: "wk_date3",
            sampled: "wk_d3_sampled",
            noSampleReason: "wk_d3_nosample"
          },
          {
            n: 4,
            date: "wk_date4",
            sampled: "wk_d4_sampled",
            noSampleReason: "wk_d4_nosample"
          },
          {
            n: 5,
            date: "wk_date5",
            sampled: "wk_d5_sampled",
            noSampleReason: "wk_d5_nosample"
          },
          {
            n: 6,
            date: "wk_date6",
            sampled: "wk_d6_sampled",
            noSampleReason: "wk_d6_nosample"
          },
          {
            n: 7,
            date: "wk_date7",
            sampled: "wk_d7_sampled",
            noSampleReason: "wk_d7_nosample"
          }
        ],
        rows: [
          {
            n: 1,
            category: "wk_cat1",
            taxon: {
              "1": "wk_fung1",
              "2": "wk_grass1",
              "3": "wk_tree1",
              "4": "wk_weed1"
            },
            daysFound: "wk_days1",
            note: "wk_note1",
            raw: {
              "1": "wk_d1r1",
              "2": "wk_d2r1",
              "3": "wk_d3r1",
              "4": "wk_d4r1",
              "5": "wk_d5r1",
              "6": "wk_d6r1",
              "7": "wk_d7r1"
            },
            converted: {
              "1": "wk_d1c1",
              "2": "wk_d2c1",
              "3": "wk_d3c1",
              "4": "wk_d4c1",
              "5": "wk_d5c1",
              "6": "wk_d6c1",
              "7": "wk_d7c1"
            }
          },
          {
            n: 2,
            category: "wk_cat2",
            taxon: {
              "1": "wk_fung2",
              "2": "wk_grass2",
              "3": "wk_tree2",
              "4": "wk_weed2"
            },
            daysFound: "wk_days2",
            note: "wk_note2",
            raw: {
              "1": "wk_d1r2",
              "2": "wk_d2r2",
              "3": "wk_d3r2",
              "4": "wk_d4r2",
              "5": "wk_d5r2",
              "6": "wk_d6r2",
              "7": "wk_d7r2"
            },
            converted: {
              "1": "wk_d1c2",
              "2": "wk_d2c2",
              "3": "wk_d3c2",
              "4": "wk_d4c2",
              "5": "wk_d5c2",
              "6": "wk_d6c2",
              "7": "wk_d7c2"
            }
          },
          {
            n: 3,
            category: "wk_cat3",
            taxon: {
              "1": "wk_fung3",
              "2": "wk_grass3",
              "3": "wk_tree3",
              "4": "wk_weed3"
            },
            daysFound: "wk_days3",
            note: "wk_note3",
            raw: {
              "1": "wk_d1r3",
              "2": "wk_d2r3",
              "3": "wk_d3r3",
              "4": "wk_d4r3",
              "5": "wk_d5r3",
              "6": "wk_d6r3",
              "7": "wk_d7r3"
            },
            converted: {
              "1": "wk_d1c3",
              "2": "wk_d2c3",
              "3": "wk_d3c3",
              "4": "wk_d4c3",
              "5": "wk_d5c3",
              "6": "wk_d6c3",
              "7": "wk_d7c3"
            }
          },
          {
            n: 4,
            category: "wk_cat4",
            taxon: {
              "1": "wk_fung4",
              "2": "wk_grass4",
              "3": "wk_tree4",
              "4": "wk_weed4"
            },
            daysFound: "wk_days4",
            note: "wk_note4",
            raw: {
              "1": "wk_d1r4",
              "2": "wk_d2r4",
              "3": "wk_d3r4",
              "4": "wk_d4r4",
              "5": "wk_d5r4",
              "6": "wk_d6r4",
              "7": "wk_d7r4"
            },
            converted: {
              "1": "wk_d1c4",
              "2": "wk_d2c4",
              "3": "wk_d3c4",
              "4": "wk_d4c4",
              "5": "wk_d5c4",
              "6": "wk_d6c4",
              "7": "wk_d7c4"
            }
          },
          {
            n: 5,
            category: "wk_cat5",
            taxon: {
              "1": "wk_fung5",
              "2": "wk_grass5",
              "3": "wk_tree5",
              "4": "wk_weed5"
            },
            daysFound: "wk_days5",
            note: "wk_note5",
            raw: {
              "1": "wk_d1r5",
              "2": "wk_d2r5",
              "3": "wk_d3r5",
              "4": "wk_d4r5",
              "5": "wk_d5r5",
              "6": "wk_d6r5",
              "7": "wk_d7r5"
            },
            converted: {
              "1": "wk_d1c5",
              "2": "wk_d2c5",
              "3": "wk_d3c5",
              "4": "wk_d4c5",
              "5": "wk_d5c5",
              "6": "wk_d6c5",
              "7": "wk_d7c5"
            }
          },
          {
            n: 6,
            category: "wk_cat6",
            taxon: {
              "1": "wk_fung6",
              "2": "wk_grass6",
              "3": "wk_tree6",
              "4": "wk_weed6"
            },
            daysFound: "wk_days6",
            note: "wk_note6",
            raw: {
              "1": "wk_d1r6",
              "2": "wk_d2r6",
              "3": "wk_d3r6",
              "4": "wk_d4r6",
              "5": "wk_d5r6",
              "6": "wk_d6r6",
              "7": "wk_d7r6"
            },
            converted: {
              "1": "wk_d1c6",
              "2": "wk_d2c6",
              "3": "wk_d3c6",
              "4": "wk_d4c6",
              "5": "wk_d5c6",
              "6": "wk_d6c6",
              "7": "wk_d7c6"
            }
          },
          {
            n: 7,
            category: "wk_cat7",
            taxon: {
              "1": "wk_fung7",
              "2": "wk_grass7",
              "3": "wk_tree7",
              "4": "wk_weed7"
            },
            daysFound: "wk_days7",
            note: "wk_note7",
            raw: {
              "1": "wk_d1r7",
              "2": "wk_d2r7",
              "3": "wk_d3r7",
              "4": "wk_d4r7",
              "5": "wk_d5r7",
              "6": "wk_d6r7",
              "7": "wk_d7r7"
            },
            converted: {
              "1": "wk_d1c7",
              "2": "wk_d2c7",
              "3": "wk_d3c7",
              "4": "wk_d4c7",
              "5": "wk_d5c7",
              "6": "wk_d6c7",
              "7": "wk_d7c7"
            }
          },
          {
            n: 8,
            category: "wk_cat8",
            taxon: {
              "1": "wk_fung8",
              "2": "wk_grass8",
              "3": "wk_tree8",
              "4": "wk_weed8"
            },
            daysFound: "wk_days8",
            note: "wk_note8",
            raw: {
              "1": "wk_d1r8",
              "2": "wk_d2r8",
              "3": "wk_d3r8",
              "4": "wk_d4r8",
              "5": "wk_d5r8",
              "6": "wk_d6r8",
              "7": "wk_d7r8"
            },
            converted: {
              "1": "wk_d1c8",
              "2": "wk_d2c8",
              "3": "wk_d3c8",
              "4": "wk_d4c8",
              "5": "wk_d5c8",
              "6": "wk_d6c8",
              "7": "wk_d7c8"
            }
          },
          {
            n: 9,
            category: "wk_cat9",
            taxon: {
              "1": "wk_fung9",
              "2": "wk_grass9",
              "3": "wk_tree9",
              "4": "wk_weed9"
            },
            daysFound: "wk_days9",
            note: "wk_note9",
            raw: {
              "1": "wk_d1r9",
              "2": "wk_d2r9",
              "3": "wk_d3r9",
              "4": "wk_d4r9",
              "5": "wk_d5r9",
              "6": "wk_d6r9",
              "7": "wk_d7r9"
            },
            converted: {
              "1": "wk_d1c9",
              "2": "wk_d2c9",
              "3": "wk_d3c9",
              "4": "wk_d4c9",
              "5": "wk_d5c9",
              "6": "wk_d6c9",
              "7": "wk_d7c9"
            }
          },
          {
            n: 10,
            category: "wk_cat10",
            taxon: {
              "1": "wk_fung10",
              "2": "wk_grass10",
              "3": "wk_tree10",
              "4": "wk_weed10"
            },
            daysFound: "wk_days10",
            note: "wk_note10",
            raw: {
              "1": "wk_d1r10",
              "2": "wk_d2r10",
              "3": "wk_d3r10",
              "4": "wk_d4r10",
              "5": "wk_d5r10",
              "6": "wk_d6r10",
              "7": "wk_d7r10"
            },
            converted: {
              "1": "wk_d1c10",
              "2": "wk_d2c10",
              "3": "wk_d3c10",
              "4": "wk_d4c10",
              "5": "wk_d5c10",
              "6": "wk_d6c10",
              "7": "wk_d7c10"
            }
          },
          {
            n: 11,
            category: "wk_cat11",
            taxon: {
              "1": "wk_fung11",
              "2": "wk_grass11",
              "3": "wk_tree11",
              "4": "wk_weed11"
            },
            daysFound: "wk_days11",
            note: "wk_note11",
            raw: {
              "1": "wk_d1r11",
              "2": "wk_d2r11",
              "3": "wk_d3r11",
              "4": "wk_d4r11",
              "5": "wk_d5r11",
              "6": "wk_d6r11",
              "7": "wk_d7r11"
            },
            converted: {
              "1": "wk_d1c11",
              "2": "wk_d2c11",
              "3": "wk_d3c11",
              "4": "wk_d4c11",
              "5": "wk_d5c11",
              "6": "wk_d6c11",
              "7": "wk_d7c11"
            }
          },
          {
            n: 12,
            category: "wk_cat12",
            taxon: {
              "1": "wk_fung12",
              "2": "wk_grass12",
              "3": "wk_tree12",
              "4": "wk_weed12"
            },
            daysFound: "wk_days12",
            note: "wk_note12",
            raw: {
              "1": "wk_d1r12",
              "2": "wk_d2r12",
              "3": "wk_d3r12",
              "4": "wk_d4r12",
              "5": "wk_d5r12",
              "6": "wk_d6r12",
              "7": "wk_d7r12"
            },
            converted: {
              "1": "wk_d1c12",
              "2": "wk_d2c12",
              "3": "wk_d3c12",
              "4": "wk_d4c12",
              "5": "wk_d5c12",
              "6": "wk_d6c12",
              "7": "wk_d7c12"
            }
          },
          {
            n: 13,
            category: "wk_cat13",
            taxon: {
              "1": "wk_fung13",
              "2": "wk_grass13",
              "3": "wk_tree13",
              "4": "wk_weed13"
            },
            daysFound: "wk_days13",
            note: "wk_note13",
            raw: {
              "1": "wk_d1r13",
              "2": "wk_d2r13",
              "3": "wk_d3r13",
              "4": "wk_d4r13",
              "5": "wk_d5r13",
              "6": "wk_d6r13",
              "7": "wk_d7r13"
            },
            converted: {
              "1": "wk_d1c13",
              "2": "wk_d2c13",
              "3": "wk_d3c13",
              "4": "wk_d4c13",
              "5": "wk_d5c13",
              "6": "wk_d6c13",
              "7": "wk_d7c13"
            }
          },
          {
            n: 14,
            category: "wk_cat14",
            taxon: {
              "1": "wk_fung14",
              "2": "wk_grass14",
              "3": "wk_tree14",
              "4": "wk_weed14"
            },
            daysFound: "wk_days14",
            note: "wk_note14",
            raw: {
              "1": "wk_d1r14",
              "2": "wk_d2r14",
              "3": "wk_d3r14",
              "4": "wk_d4r14",
              "5": "wk_d5r14",
              "6": "wk_d6r14",
              "7": "wk_d7r14"
            },
            converted: {
              "1": "wk_d1c14",
              "2": "wk_d2c14",
              "3": "wk_d3c14",
              "4": "wk_d4c14",
              "5": "wk_d5c14",
              "6": "wk_d6c14",
              "7": "wk_d7c14"
            }
          },
          {
            n: 15,
            category: "wk_cat15",
            taxon: {
              "1": "wk_fung15",
              "2": "wk_grass15",
              "3": "wk_tree15",
              "4": "wk_weed15"
            },
            daysFound: "wk_days15",
            note: "wk_note15",
            raw: {
              "1": "wk_d1r15",
              "2": "wk_d2r15",
              "3": "wk_d3r15",
              "4": "wk_d4r15",
              "5": "wk_d5r15",
              "6": "wk_d6r15",
              "7": "wk_d7r15"
            },
            converted: {
              "1": "wk_d1c15",
              "2": "wk_d2c15",
              "3": "wk_d3c15",
              "4": "wk_d4c15",
              "5": "wk_d5c15",
              "6": "wk_d6c15",
              "7": "wk_d7c15"
            }
          },
          {
            n: 16,
            category: "wk_cat16",
            taxon: {
              "1": "wk_fung16",
              "2": "wk_grass16",
              "3": "wk_tree16",
              "4": "wk_weed16"
            },
            daysFound: "wk_days16",
            note: "wk_note16",
            raw: {
              "1": "wk_d1r16",
              "2": "wk_d2r16",
              "3": "wk_d3r16",
              "4": "wk_d4r16",
              "5": "wk_d5r16",
              "6": "wk_d6r16",
              "7": "wk_d7r16"
            },
            converted: {
              "1": "wk_d1c16",
              "2": "wk_d2c16",
              "3": "wk_d3c16",
              "4": "wk_d4c16",
              "5": "wk_d5c16",
              "6": "wk_d6c16",
              "7": "wk_d7c16"
            }
          },
          {
            n: 17,
            category: "wk_cat17",
            taxon: {
              "1": "wk_fung17",
              "2": "wk_grass17",
              "3": "wk_tree17",
              "4": "wk_weed17"
            },
            daysFound: "wk_days17",
            note: "wk_note17",
            raw: {
              "1": "wk_d1r17",
              "2": "wk_d2r17",
              "3": "wk_d3r17",
              "4": "wk_d4r17",
              "5": "wk_d5r17",
              "6": "wk_d6r17",
              "7": "wk_d7r17"
            },
            converted: {
              "1": "wk_d1c17",
              "2": "wk_d2c17",
              "3": "wk_d3c17",
              "4": "wk_d4c17",
              "5": "wk_d5c17",
              "6": "wk_d6c17",
              "7": "wk_d7c17"
            }
          },
          {
            n: 18,
            category: "wk_cat18",
            taxon: {
              "1": "wk_fung18",
              "2": "wk_grass18",
              "3": "wk_tree18",
              "4": "wk_weed18"
            },
            daysFound: "wk_days18",
            note: "wk_note18",
            raw: {
              "1": "wk_d1r18",
              "2": "wk_d2r18",
              "3": "wk_d3r18",
              "4": "wk_d4r18",
              "5": "wk_d5r18",
              "6": "wk_d6r18",
              "7": "wk_d7r18"
            },
            converted: {
              "1": "wk_d1c18",
              "2": "wk_d2c18",
              "3": "wk_d3c18",
              "4": "wk_d4c18",
              "5": "wk_d5c18",
              "6": "wk_d6c18",
              "7": "wk_d7c18"
            }
          },
          {
            n: 19,
            category: "wk_cat19",
            taxon: {
              "1": "wk_fung19",
              "2": "wk_grass19",
              "3": "wk_tree19",
              "4": "wk_weed19"
            },
            daysFound: "wk_days19",
            note: "wk_note19",
            raw: {
              "1": "wk_d1r19",
              "2": "wk_d2r19",
              "3": "wk_d3r19",
              "4": "wk_d4r19",
              "5": "wk_d5r19",
              "6": "wk_d6r19",
              "7": "wk_d7r19"
            },
            converted: {
              "1": "wk_d1c19",
              "2": "wk_d2c19",
              "3": "wk_d3c19",
              "4": "wk_d4c19",
              "5": "wk_d5c19",
              "6": "wk_d6c19",
              "7": "wk_d7c19"
            }
          },
          {
            n: 20,
            category: "wk_cat20",
            taxon: {
              "1": "wk_fung20",
              "2": "wk_grass20",
              "3": "wk_tree20",
              "4": "wk_weed20"
            },
            daysFound: "wk_days20",
            note: "wk_note20",
            raw: {
              "1": "wk_d1r20",
              "2": "wk_d2r20",
              "3": "wk_d3r20",
              "4": "wk_d4r20",
              "5": "wk_d5r20",
              "6": "wk_d6r20",
              "7": "wk_d7r20"
            },
            converted: {
              "1": "wk_d1c20",
              "2": "wk_d2c20",
              "3": "wk_d3c20",
              "4": "wk_d4c20",
              "5": "wk_d5c20",
              "6": "wk_d6c20",
              "7": "wk_d7c20"
            }
          },
          {
            n: 21,
            category: "wk_cat21",
            taxon: {
              "1": "wk_fung21",
              "2": "wk_grass21",
              "3": "wk_tree21",
              "4": "wk_weed21"
            },
            daysFound: "wk_days21",
            note: "wk_note21",
            raw: {
              "1": "wk_d1r21",
              "2": "wk_d2r21",
              "3": "wk_d3r21",
              "4": "wk_d4r21",
              "5": "wk_d5r21",
              "6": "wk_d6r21",
              "7": "wk_d7r21"
            },
            converted: {
              "1": "wk_d1c21",
              "2": "wk_d2c21",
              "3": "wk_d3c21",
              "4": "wk_d4c21",
              "5": "wk_d5c21",
              "6": "wk_d6c21",
              "7": "wk_d7c21"
            }
          },
          {
            n: 22,
            category: "wk_cat22",
            taxon: {
              "1": "wk_fung22",
              "2": "wk_grass22",
              "3": "wk_tree22",
              "4": "wk_weed22"
            },
            daysFound: "wk_days22",
            note: "wk_note22",
            raw: {
              "1": "wk_d1r22",
              "2": "wk_d2r22",
              "3": "wk_d3r22",
              "4": "wk_d4r22",
              "5": "wk_d5r22",
              "6": "wk_d6r22",
              "7": "wk_d7r22"
            },
            converted: {
              "1": "wk_d1c22",
              "2": "wk_d2c22",
              "3": "wk_d3c22",
              "4": "wk_d4c22",
              "5": "wk_d5c22",
              "6": "wk_d6c22",
              "7": "wk_d7c22"
            }
          },
          {
            n: 23,
            category: "wk_cat23",
            taxon: {
              "1": "wk_fung23",
              "2": "wk_grass23",
              "3": "wk_tree23",
              "4": "wk_weed23"
            },
            daysFound: "wk_days23",
            note: "wk_note23",
            raw: {
              "1": "wk_d1r23",
              "2": "wk_d2r23",
              "3": "wk_d3r23",
              "4": "wk_d4r23",
              "5": "wk_d5r23",
              "6": "wk_d6r23",
              "7": "wk_d7r23"
            },
            converted: {
              "1": "wk_d1c23",
              "2": "wk_d2c23",
              "3": "wk_d3c23",
              "4": "wk_d4c23",
              "5": "wk_d5c23",
              "6": "wk_d6c23",
              "7": "wk_d7c23"
            }
          },
          {
            n: 24,
            category: "wk_cat24",
            taxon: {
              "1": "wk_fung24",
              "2": "wk_grass24",
              "3": "wk_tree24",
              "4": "wk_weed24"
            },
            daysFound: "wk_days24",
            note: "wk_note24",
            raw: {
              "1": "wk_d1r24",
              "2": "wk_d2r24",
              "3": "wk_d3r24",
              "4": "wk_d4r24",
              "5": "wk_d5r24",
              "6": "wk_d6r24",
              "7": "wk_d7r24"
            },
            converted: {
              "1": "wk_d1c24",
              "2": "wk_d2c24",
              "3": "wk_d3c24",
              "4": "wk_d4c24",
              "5": "wk_d5c24",
              "6": "wk_d6c24",
              "7": "wk_d7c24"
            }
          },
          {
            n: 25,
            category: "wk_cat25",
            taxon: {
              "1": "wk_fung25",
              "2": "wk_grass25",
              "3": "wk_tree25",
              "4": "wk_weed25"
            },
            daysFound: "wk_days25",
            note: "wk_note25",
            raw: {
              "1": "wk_d1r25",
              "2": "wk_d2r25",
              "3": "wk_d3r25",
              "4": "wk_d4r25",
              "5": "wk_d5r25",
              "6": "wk_d6r25",
              "7": "wk_d7r25"
            },
            converted: {
              "1": "wk_d1c25",
              "2": "wk_d2c25",
              "3": "wk_d3c25",
              "4": "wk_d4c25",
              "5": "wk_d5c25",
              "6": "wk_d6c25",
              "7": "wk_d7c25"
            }
          },
          {
            n: 26,
            category: "wk_cat26",
            taxon: {
              "1": "wk_fung26",
              "2": "wk_grass26",
              "3": "wk_tree26",
              "4": "wk_weed26"
            },
            daysFound: "wk_days26",
            note: "wk_note26",
            raw: {
              "1": "wk_d1r26",
              "2": "wk_d2r26",
              "3": "wk_d3r26",
              "4": "wk_d4r26",
              "5": "wk_d5r26",
              "6": "wk_d6r26",
              "7": "wk_d7r26"
            },
            converted: {
              "1": "wk_d1c26",
              "2": "wk_d2c26",
              "3": "wk_d3c26",
              "4": "wk_d4c26",
              "5": "wk_d5c26",
              "6": "wk_d6c26",
              "7": "wk_d7c26"
            }
          },
          {
            n: 27,
            category: "wk_cat27",
            taxon: {
              "1": "wk_fung27",
              "2": "wk_grass27",
              "3": "wk_tree27",
              "4": "wk_weed27"
            },
            daysFound: "wk_days27",
            note: "wk_note27",
            raw: {
              "1": "wk_d1r27",
              "2": "wk_d2r27",
              "3": "wk_d3r27",
              "4": "wk_d4r27",
              "5": "wk_d5r27",
              "6": "wk_d6r27",
              "7": "wk_d7r27"
            },
            converted: {
              "1": "wk_d1c27",
              "2": "wk_d2c27",
              "3": "wk_d3c27",
              "4": "wk_d4c27",
              "5": "wk_d5c27",
              "6": "wk_d6c27",
              "7": "wk_d7c27"
            }
          },
          {
            n: 28,
            category: "wk_cat28",
            taxon: {
              "1": "wk_fung28",
              "2": "wk_grass28",
              "3": "wk_tree28",
              "4": "wk_weed28"
            },
            daysFound: "wk_days28",
            note: "wk_note28",
            raw: {
              "1": "wk_d1r28",
              "2": "wk_d2r28",
              "3": "wk_d3r28",
              "4": "wk_d4r28",
              "5": "wk_d5r28",
              "6": "wk_d6r28",
              "7": "wk_d7r28"
            },
            converted: {
              "1": "wk_d1c28",
              "2": "wk_d2c28",
              "3": "wk_d3c28",
              "4": "wk_d4c28",
              "5": "wk_d5c28",
              "6": "wk_d6c28",
              "7": "wk_d7c28"
            }
          },
          {
            n: 29,
            category: "wk_cat29",
            taxon: {
              "1": "wk_fung29",
              "2": "wk_grass29",
              "3": "wk_tree29",
              "4": "wk_weed29"
            },
            daysFound: "wk_days29",
            note: "wk_note29",
            raw: {
              "1": "wk_d1r29",
              "2": "wk_d2r29",
              "3": "wk_d3r29",
              "4": "wk_d4r29",
              "5": "wk_d5r29",
              "6": "wk_d6r29",
              "7": "wk_d7r29"
            },
            converted: {
              "1": "wk_d1c29",
              "2": "wk_d2c29",
              "3": "wk_d3c29",
              "4": "wk_d4c29",
              "5": "wk_d5c29",
              "6": "wk_d6c29",
              "7": "wk_d7c29"
            }
          },
          {
            n: 30,
            category: "wk_cat30",
            taxon: {
              "1": "wk_fung30",
              "2": "wk_grass30",
              "3": "wk_tree30",
              "4": "wk_weed30"
            },
            daysFound: "wk_days30",
            note: "wk_note30",
            raw: {
              "1": "wk_d1r30",
              "2": "wk_d2r30",
              "3": "wk_d3r30",
              "4": "wk_d4r30",
              "5": "wk_d5r30",
              "6": "wk_d6r30",
              "7": "wk_d7r30"
            },
            converted: {
              "1": "wk_d1c30",
              "2": "wk_d2c30",
              "3": "wk_d3c30",
              "4": "wk_d4c30",
              "5": "wk_d5c30",
              "6": "wk_d6c30",
              "7": "wk_d7c30"
            }
          },
          {
            n: 31,
            category: "wk_cat31",
            taxon: {
              "1": "wk_fung31",
              "2": "wk_grass31",
              "3": "wk_tree31",
              "4": "wk_weed31"
            },
            daysFound: "wk_days31",
            note: "wk_note31",
            raw: {
              "1": "wk_d1r31",
              "2": "wk_d2r31",
              "3": "wk_d3r31",
              "4": "wk_d4r31",
              "5": "wk_d5r31",
              "6": "wk_d6r31",
              "7": "wk_d7r31"
            },
            converted: {
              "1": "wk_d1c31",
              "2": "wk_d2c31",
              "3": "wk_d3c31",
              "4": "wk_d4c31",
              "5": "wk_d5c31",
              "6": "wk_d6c31",
              "7": "wk_d7c31"
            }
          },
          {
            n: 32,
            category: "wk_cat32",
            taxon: {
              "1": "wk_fung32",
              "2": "wk_grass32",
              "3": "wk_tree32",
              "4": "wk_weed32"
            },
            daysFound: "wk_days32",
            note: "wk_note32",
            raw: {
              "1": "wk_d1r32",
              "2": "wk_d2r32",
              "3": "wk_d3r32",
              "4": "wk_d4r32",
              "5": "wk_d5r32",
              "6": "wk_d6r32",
              "7": "wk_d7r32"
            },
            converted: {
              "1": "wk_d1c32",
              "2": "wk_d2c32",
              "3": "wk_d3c32",
              "4": "wk_d4c32",
              "5": "wk_d5c32",
              "6": "wk_d6c32",
              "7": "wk_d7c32"
            }
          },
          {
            n: 33,
            category: "wk_cat33",
            taxon: {
              "1": "wk_fung33",
              "2": "wk_grass33",
              "3": "wk_tree33",
              "4": "wk_weed33"
            },
            daysFound: "wk_days33",
            note: "wk_note33",
            raw: {
              "1": "wk_d1r33",
              "2": "wk_d2r33",
              "3": "wk_d3r33",
              "4": "wk_d4r33",
              "5": "wk_d5r33",
              "6": "wk_d6r33",
              "7": "wk_d7r33"
            },
            converted: {
              "1": "wk_d1c33",
              "2": "wk_d2c33",
              "3": "wk_d3c33",
              "4": "wk_d4c33",
              "5": "wk_d5c33",
              "6": "wk_d6c33",
              "7": "wk_d7c33"
            }
          },
          {
            n: 34,
            category: "wk_cat34",
            taxon: {
              "1": "wk_fung34",
              "2": "wk_grass34",
              "3": "wk_tree34",
              "4": "wk_weed34"
            },
            daysFound: "wk_days34",
            note: "wk_note34",
            raw: {
              "1": "wk_d1r34",
              "2": "wk_d2r34",
              "3": "wk_d3r34",
              "4": "wk_d4r34",
              "5": "wk_d5r34",
              "6": "wk_d6r34",
              "7": "wk_d7r34"
            },
            converted: {
              "1": "wk_d1c34",
              "2": "wk_d2c34",
              "3": "wk_d3c34",
              "4": "wk_d4c34",
              "5": "wk_d5c34",
              "6": "wk_d6c34",
              "7": "wk_d7c34"
            }
          },
          {
            n: 35,
            category: "wk_cat35",
            taxon: {
              "1": "wk_fung35",
              "2": "wk_grass35",
              "3": "wk_tree35",
              "4": "wk_weed35"
            },
            daysFound: "wk_days35",
            note: "wk_note35",
            raw: {
              "1": "wk_d1r35",
              "2": "wk_d2r35",
              "3": "wk_d3r35",
              "4": "wk_d4r35",
              "5": "wk_d5r35",
              "6": "wk_d6r35",
              "7": "wk_d7r35"
            },
            converted: {
              "1": "wk_d1c35",
              "2": "wk_d2c35",
              "3": "wk_d3c35",
              "4": "wk_d4c35",
              "5": "wk_d5c35",
              "6": "wk_d6c35",
              "7": "wk_d7c35"
            }
          },
          {
            n: 36,
            category: "wk_cat36",
            taxon: {
              "1": "wk_fung36",
              "2": "wk_grass36",
              "3": "wk_tree36",
              "4": "wk_weed36"
            },
            daysFound: "wk_days36",
            note: "wk_note36",
            raw: {
              "1": "wk_d1r36",
              "2": "wk_d2r36",
              "3": "wk_d3r36",
              "4": "wk_d4r36",
              "5": "wk_d5r36",
              "6": "wk_d6r36",
              "7": "wk_d7r36"
            },
            converted: {
              "1": "wk_d1c36",
              "2": "wk_d2c36",
              "3": "wk_d3c36",
              "4": "wk_d4c36",
              "5": "wk_d5c36",
              "6": "wk_d6c36",
              "7": "wk_d7c36"
            }
          },
          {
            n: 37,
            category: "wk_cat37",
            taxon: {
              "1": "wk_fung37",
              "2": "wk_grass37",
              "3": "wk_tree37",
              "4": "wk_weed37"
            },
            daysFound: "wk_days37",
            note: "wk_note37",
            raw: {
              "1": "wk_d1r37",
              "2": "wk_d2r37",
              "3": "wk_d3r37",
              "4": "wk_d4r37",
              "5": "wk_d5r37",
              "6": "wk_d6r37",
              "7": "wk_d7r37"
            },
            converted: {
              "1": "wk_d1c37",
              "2": "wk_d2c37",
              "3": "wk_d3c37",
              "4": "wk_d4c37",
              "5": "wk_d5c37",
              "6": "wk_d6c37",
              "7": "wk_d7c37"
            }
          },
          {
            n: 38,
            category: "wk_cat38",
            taxon: {
              "1": "wk_fung38",
              "2": "wk_grass38",
              "3": "wk_tree38",
              "4": "wk_weed38"
            },
            daysFound: "wk_days38",
            note: "wk_note38",
            raw: {
              "1": "wk_d1r38",
              "2": "wk_d2r38",
              "3": "wk_d3r38",
              "4": "wk_d4r38",
              "5": "wk_d5r38",
              "6": "wk_d6r38",
              "7": "wk_d7r38"
            },
            converted: {
              "1": "wk_d1c38",
              "2": "wk_d2c38",
              "3": "wk_d3c38",
              "4": "wk_d4c38",
              "5": "wk_d5c38",
              "6": "wk_d6c38",
              "7": "wk_d7c38"
            }
          },
          {
            n: 39,
            category: "wk_cat39",
            taxon: {
              "1": "wk_fung39",
              "2": "wk_grass39",
              "3": "wk_tree39",
              "4": "wk_weed39"
            },
            daysFound: "wk_days39",
            note: "wk_note39",
            raw: {
              "1": "wk_d1r39",
              "2": "wk_d2r39",
              "3": "wk_d3r39",
              "4": "wk_d4r39",
              "5": "wk_d5r39",
              "6": "wk_d6r39",
              "7": "wk_d7r39"
            },
            converted: {
              "1": "wk_d1c39",
              "2": "wk_d2c39",
              "3": "wk_d3c39",
              "4": "wk_d4c39",
              "5": "wk_d5c39",
              "6": "wk_d6c39",
              "7": "wk_d7c39"
            }
          },
          {
            n: 40,
            category: "wk_cat40",
            taxon: {
              "1": "wk_fung40",
              "2": "wk_grass40",
              "3": "wk_tree40",
              "4": "wk_weed40"
            },
            daysFound: "wk_days40",
            note: "wk_note40",
            raw: {
              "1": "wk_d1r40",
              "2": "wk_d2r40",
              "3": "wk_d3r40",
              "4": "wk_d4r40",
              "5": "wk_d5r40",
              "6": "wk_d6r40",
              "7": "wk_d7r40"
            },
            converted: {
              "1": "wk_d1c40",
              "2": "wk_d2c40",
              "3": "wk_d3c40",
              "4": "wk_d4c40",
              "5": "wk_d5c40",
              "6": "wk_d6c40",
              "7": "wk_d7c40"
            }
          },
          {
            n: 41,
            category: "wk_cat41",
            taxon: {
              "1": "wk_fung41",
              "2": "wk_grass41",
              "3": "wk_tree41",
              "4": "wk_weed41"
            },
            daysFound: "wk_days41",
            note: "wk_note41",
            raw: {
              "1": "wk_d1r41",
              "2": "wk_d2r41",
              "3": "wk_d3r41",
              "4": "wk_d4r41",
              "5": "wk_d5r41",
              "6": "wk_d6r41",
              "7": "wk_d7r41"
            },
            converted: {
              "1": "wk_d1c41",
              "2": "wk_d2c41",
              "3": "wk_d3c41",
              "4": "wk_d4c41",
              "5": "wk_d5c41",
              "6": "wk_d6c41",
              "7": "wk_d7c41"
            }
          },
          {
            n: 42,
            category: "wk_cat42",
            taxon: {
              "1": "wk_fung42",
              "2": "wk_grass42",
              "3": "wk_tree42",
              "4": "wk_weed42"
            },
            daysFound: "wk_days42",
            note: "wk_note42",
            raw: {
              "1": "wk_d1r42",
              "2": "wk_d2r42",
              "3": "wk_d3r42",
              "4": "wk_d4r42",
              "5": "wk_d5r42",
              "6": "wk_d6r42",
              "7": "wk_d7r42"
            },
            converted: {
              "1": "wk_d1c42",
              "2": "wk_d2c42",
              "3": "wk_d3c42",
              "4": "wk_d4c42",
              "5": "wk_d5c42",
              "6": "wk_d6c42",
              "7": "wk_d7c42"
            }
          },
          {
            n: 43,
            category: "wk_cat43",
            taxon: {
              "1": "wk_fung43",
              "2": "wk_grass43",
              "3": "wk_tree43",
              "4": "wk_weed43"
            },
            daysFound: "wk_days43",
            note: "wk_note43",
            raw: {
              "1": "wk_d1r43",
              "2": "wk_d2r43",
              "3": "wk_d3r43",
              "4": "wk_d4r43",
              "5": "wk_d5r43",
              "6": "wk_d6r43",
              "7": "wk_d7r43"
            },
            converted: {
              "1": "wk_d1c43",
              "2": "wk_d2c43",
              "3": "wk_d3c43",
              "4": "wk_d4c43",
              "5": "wk_d5c43",
              "6": "wk_d6c43",
              "7": "wk_d7c43"
            }
          },
          {
            n: 44,
            category: "wk_cat44",
            taxon: {
              "1": "wk_fung44",
              "2": "wk_grass44",
              "3": "wk_tree44",
              "4": "wk_weed44"
            },
            daysFound: "wk_days44",
            note: "wk_note44",
            raw: {
              "1": "wk_d1r44",
              "2": "wk_d2r44",
              "3": "wk_d3r44",
              "4": "wk_d4r44",
              "5": "wk_d5r44",
              "6": "wk_d6r44",
              "7": "wk_d7r44"
            },
            converted: {
              "1": "wk_d1c44",
              "2": "wk_d2c44",
              "3": "wk_d3c44",
              "4": "wk_d4c44",
              "5": "wk_d5c44",
              "6": "wk_d6c44",
              "7": "wk_d7c44"
            }
          },
          {
            n: 45,
            category: "wk_cat45",
            taxon: {
              "1": "wk_fung45",
              "2": "wk_grass45",
              "3": "wk_tree45",
              "4": "wk_weed45"
            },
            daysFound: "wk_days45",
            note: "wk_note45",
            raw: {
              "1": "wk_d1r45",
              "2": "wk_d2r45",
              "3": "wk_d3r45",
              "4": "wk_d4r45",
              "5": "wk_d5r45",
              "6": "wk_d6r45",
              "7": "wk_d7r45"
            },
            converted: {
              "1": "wk_d1c45",
              "2": "wk_d2c45",
              "3": "wk_d3c45",
              "4": "wk_d4c45",
              "5": "wk_d5c45",
              "6": "wk_d6c45",
              "7": "wk_d7c45"
            }
          },
          {
            n: 46,
            category: "wk_cat46",
            taxon: {
              "1": "wk_fung46",
              "2": "wk_grass46",
              "3": "wk_tree46",
              "4": "wk_weed46"
            },
            daysFound: "wk_days46",
            note: "wk_note46",
            raw: {
              "1": "wk_d1r46",
              "2": "wk_d2r46",
              "3": "wk_d3r46",
              "4": "wk_d4r46",
              "5": "wk_d5r46",
              "6": "wk_d6r46",
              "7": "wk_d7r46"
            },
            converted: {
              "1": "wk_d1c46",
              "2": "wk_d2c46",
              "3": "wk_d3c46",
              "4": "wk_d4c46",
              "5": "wk_d5c46",
              "6": "wk_d6c46",
              "7": "wk_d7c46"
            }
          },
          {
            n: 47,
            category: "wk_cat47",
            taxon: {
              "1": "wk_fung47",
              "2": "wk_grass47",
              "3": "wk_tree47",
              "4": "wk_weed47"
            },
            daysFound: "wk_days47",
            note: "wk_note47",
            raw: {
              "1": "wk_d1r47",
              "2": "wk_d2r47",
              "3": "wk_d3r47",
              "4": "wk_d4r47",
              "5": "wk_d5r47",
              "6": "wk_d6r47",
              "7": "wk_d7r47"
            },
            converted: {
              "1": "wk_d1c47",
              "2": "wk_d2c47",
              "3": "wk_d3c47",
              "4": "wk_d4c47",
              "5": "wk_d5c47",
              "6": "wk_d6c47",
              "7": "wk_d7c47"
            }
          },
          {
            n: 48,
            category: "wk_cat48",
            taxon: {
              "1": "wk_fung48",
              "2": "wk_grass48",
              "3": "wk_tree48",
              "4": "wk_weed48"
            },
            daysFound: "wk_days48",
            note: "wk_note48",
            raw: {
              "1": "wk_d1r48",
              "2": "wk_d2r48",
              "3": "wk_d3r48",
              "4": "wk_d4r48",
              "5": "wk_d5r48",
              "6": "wk_d6r48",
              "7": "wk_d7r48"
            },
            converted: {
              "1": "wk_d1c48",
              "2": "wk_d2c48",
              "3": "wk_d3c48",
              "4": "wk_d4c48",
              "5": "wk_d5c48",
              "6": "wk_d6c48",
              "7": "wk_d7c48"
            }
          },
          {
            n: 49,
            category: "wk_cat49",
            taxon: {
              "1": "wk_fung49",
              "2": "wk_grass49",
              "3": "wk_tree49",
              "4": "wk_weed49"
            },
            daysFound: "wk_days49",
            note: "wk_note49",
            raw: {
              "1": "wk_d1r49",
              "2": "wk_d2r49",
              "3": "wk_d3r49",
              "4": "wk_d4r49",
              "5": "wk_d5r49",
              "6": "wk_d6r49",
              "7": "wk_d7r49"
            },
            converted: {
              "1": "wk_d1c49",
              "2": "wk_d2c49",
              "3": "wk_d3c49",
              "4": "wk_d4c49",
              "5": "wk_d5c49",
              "6": "wk_d6c49",
              "7": "wk_d7c49"
            }
          },
          {
            n: 50,
            category: "wk_cat50",
            taxon: {
              "1": "wk_fung50",
              "2": "wk_grass50",
              "3": "wk_tree50",
              "4": "wk_weed50"
            },
            daysFound: "wk_days50",
            note: "wk_note50",
            raw: {
              "1": "wk_d1r50",
              "2": "wk_d2r50",
              "3": "wk_d3r50",
              "4": "wk_d4r50",
              "5": "wk_d5r50",
              "6": "wk_d6r50",
              "7": "wk_d7r50"
            },
            converted: {
              "1": "wk_d1c50",
              "2": "wk_d2c50",
              "3": "wk_d3c50",
              "4": "wk_d4c50",
              "5": "wk_d5c50",
              "6": "wk_d6c50",
              "7": "wk_d7c50"
            }
          }
        ],
        legacyTaxonToV2: {
          "tree:1": 1001,
          "tree:2": 1002,
          "tree:3": 1003,
          "tree:4": 1004,
          "tree:5": 1005,
          "tree:6": 1006,
          "tree:7": 1007,
          "tree:8": 1008,
          "tree:9": 1009,
          "tree:11": 1010,
          "tree:10": 1011,
          "tree:12": 1012,
          "tree:13": 1013,
          "tree:14": 1014,
          "tree:15": 1015,
          "tree:16": 1016,
          "tree:17": 1017,
          "tree:18": 1018,
          "tree:19": 1019,
          "tree:20": 1020,
          "tree:21": 1021,
          "tree:22": 1022,
          "tree:23": 1023,
          "tree:24": 1024,
          "tree:25": 1025,
          "tree:26": 1026,
          "tree:27": 1027,
          "tree:28": 1028,
          "tree:29": 1029,
          "tree:30": 1030,
          "tree:31": 1031,
          "tree:32": 1032,
          "tree:33": 1033,
          "tree:34": 1034,
          "tree:35": 1035,
          "tree:36": 1036,
          "tree:37": 1037,
          "tree:38": 1038,
          "tree:39": 1039,
          "tree:40": 1040,
          "tree:41": 1041,
          "tree:42": 1042,
          "tree:43": 1043,
          "tree:44": 1044,
          "tree:45": 1045,
          "tree:46": 1046,
          "tree:47": 1047,
          "tree:48": 1048,
          "tree:49": 1049,
          "tree:50": 1050,
          "tree:51": 1051,
          "tree:52": 1052,
          "tree:53": 1053,
          "grass:1": 2001,
          "grass:2": 2002,
          "weed:1": 3001,
          "weed:2": 3002,
          "weed:3": 3003,
          "weed:4": 3004,
          "weed:5": 3005,
          "weed:6": 3006,
          "weed:7": 3007,
          "weed:8": 3008,
          "weed:9": 3009,
          "weed:10": 3010,
          "weed:11": 3011,
          "weed:12": 3012,
          "weed:13": 3013,
          "weed:14": 3014,
          "weed:15": 3015,
          "weed:16": 3016,
          "weed:17": 3017,
          "weed:18": 3018,
          "weed:19": 3019,
          "weed:20": 3020,
          "weed:21": 3021,
          "weed:22": 3022,
          "weed:23": 3023,
          "weed:24": 3024,
          "weed:25": 3025,
          "weed:26": 3026,
          "weed:27": 3027,
          "weed:28": 3028,
          "weed:29": 3029,
          "weed:30": 3030,
          "weed:31": 3031,
          "weed:32": 3032,
          "weed:33": 3033,
          "weed:34": 3034,
          "weed:35": 3035,
          "weed:37": 3036,
          "weed:38": 3037,
          "weed:39": 3038,
          "weed:40": 3039,
          "weed:41": 3040,
          "weed:42": 3041,
          "weed:43": 3042,
          "weed:44": 3043,
          "weed:45": 3044,
          "weed:46": 3045,
          "weed:47": 3046,
          "weed:49": 3047,
          "weed:50": 3048,
          "weed:52": 3049,
          "weed:53": 3050,
          "fungal:1": 4001,
          "fungal:3": 4002,
          "fungal:4": 4003,
          "fungal:5": 4004,
          "fungal:6": 4005,
          "fungal:7": 4006,
          "fungal:8": 4007,
          "fungal:9": 4008,
          "fungal:10": 4009,
          "fungal:11": 4010,
          "fungal:12": 4011,
          "fungal:13": 4012,
          "fungal:14": 4013,
          "fungal:18": 4014,
          "fungal:15": 4015,
          "fungal:16": 4016,
          "fungal:17": 4017,
          "fungal:20": 4018,
          "fungal:21": 4019,
          "fungal:22": 4020,
          "fungal:23": 4021,
          "fungal:24": 4022,
          "fungal:25": 4023,
          "fungal:27": 4024,
          "fungal:26": 4025,
          "fungal:29": 4026,
          "fungal:31": 4027,
          "fungal:32": 4028,
          "fungal:34": 4029,
          "fungal:35": 4030,
          "fungal:36": 4031,
          "fungal:38": 4032,
          "fungal:28": 4033,
          "fungal:37": 4999,
          "fungal:2": 5001,
          "fungal:19": 5002,
          "weed:36": 5003,
          "weed:48": 5004,
          "grass:3": 9001,
          "tree:54": 9001,
          "weed:54": 9001,
          "fungal:33": 4016,
          "fungal:30": 4027,
          "weed:51": 3006
        },
        taxonLabels: {
          "fungal:1": "Alternaria",
          "fungal:2": "Algae",
          "fungal:3": "Arthrinium",
          "fungal:4": "Ascospores",
          "fungal:5": "Aspergillus/Penicillium",
          "fungal:6": "Basidiospores",
          "fungal:7": "Beltrania",
          "fungal:8": "Bispora",
          "fungal:9": "Botryodiplodia",
          "fungal:10": "Ceratosporiella",
          "fungal:11": "Chaetomium",
          "fungal:12": "Cladosporium",
          "fungal:13": "Curvularia",
          "fungal:14": "Epicoccum",
          "fungal:15": "Fusarium",
          "fungal:16": "Helminthosporium/Drechslera",
          "fungal:17": "Leptosphaeria",
          "fungal:18": "Mildew",
          "fungal:19": "Moss",
          "fungal:20": "Nigrospora",
          "fungal:21": "Periconia",
          "fungal:22": "Pithomyces",
          "fungal:23": "Pleospora",
          "fungal:24": "Polythrincium",
          "fungal:25": "Puccinia",
          "fungal:26": "Rhizopus",
          "fungal:27": "Rusts",
          "fungal:28": "Smuts",
          "fungal:29": "Spegazzinia",
          "fungal:30": "Sporormia",
          "fungal:31": "Sporormiella",
          "fungal:32": "Stemphyllium",
          "fungal:33": "Helminthosporium",
          "fungal:34": "Tetraploa",
          "fungal:35": "Torula",
          "fungal:36": "Trichonis",
          "fungal:37": "Unidentified Fungal Spores",
          "fungal:38": "Ulocladium",
          "grass:1": "Poaceae; Grass",
          "grass:2": "Zea mays; Maize",
          "grass:3": "Unidentified Pollen",
          "tree:1": "Acacia-type; Acacia",
          "tree:2": "Acer; Maple",
          "tree:3": "Anacardiaceae; Sumac",
          "tree:4": "Araucariaceae; Monkey puzzle",
          "tree:5": "Arecaceae; Palm",
          "tree:6": "Betula; Birch",
          "tree:7": "Buddleja; False olive",
          "tree:8": "Carpinus betulus; European hornbeam",
          "tree:9": "Carpinus orientalis-ostrya type; Oriental hornbeam",
          "tree:10": "Casuarina; Australian pine",
          "tree:11": "Carya; Pecan",
          "tree:12": "Cedrus; Cedar",
          "tree:13": "Celtis; Hackberry",
          "tree:14": "Citrus; Lemon",
          "tree:15": "Combretaceae; Bushwillow",
          "tree:16": "Cupressaceae; Cypress",
          "tree:17": "Delonix; Flamboyant tree",
          "tree:18": "Dodonaea; Sand olive",
          "tree:19": "Ebenaceae; Ebony/Persimmon",
          "tree:20": "Erythrina; Coral tree",
          "tree:21": "Euclea; Guarri",
          "tree:22": "Fabaceae; Pea family",
          "tree:23": "Fagus; Beech",
          "tree:24": "Fraxinus; Ash",
          "tree:25": "Hippocastinaceae; Chestnut",
          "tree:26": "Ilex; Cape holly",
          "tree:27": "Jacaranda; Jacaranda",
          "tree:28": "Juglandaceae; Walnut",
          "tree:29": "Larix; Larch",
          "tree:30": "Ligustrum; Privet",
          "tree:31": "Liquidambar; Sweetgum",
          "tree:32": "Melia; Syringa",
          "tree:33": "Mimusops; Red milkwood",
          "tree:34": "Moraceae; Mulberry",
          "tree:35": "Morella/Myricaceae; Waxberry",
          "tree:36": "Myrtaceae; Eucalyptus",
          "tree:37": "Nuxia sp; Forest elder",
          "tree:38": "Oleaceae; Olive",
          "tree:39": "Picea; Spruce",
          "tree:40": "Pinus; Pine",
          "tree:41": "Platanus; Plane",
          "tree:42": "Podocarpus; Yellowwood",
          "tree:43": "Populus; Poplar",
          "tree:44": "Prosopis; Mesquite",
          "tree:45": "Quercus; Oak",
          "tree:46": "Rhamnaceae; Buckthorns",
          "tree:47": "Rhus/Searsia; Karee",
          "tree:48": "Salix; Willow",
          "tree:49": "Sapotaceae; Star apple",
          "tree:50": "Schinus; Pepper tree",
          "tree:51": "Sclerocarya; Marula",
          "tree:52": "Tiliaceae; Lindens",
          "tree:53": "Ulmaceae; Elm",
          "tree:54": "Unidentified Pollen",
          "weed:1": "Aizoaceae; Ice plants",
          "weed:2": "Amaranthus; Pigweed",
          "weed:3": "Amaryllidaceae; Lily",
          "weed:4": "Ambrosia; Ragweed",
          "weed:5": "Anthospermum; Katstert",
          "weed:6": "Apiaceae; Carrot/celery",
          "weed:7": "Artemisia; Mugwort",
          "weed:8": "Asphodelaceae; Aloe",
          "weed:9": "Asteraceae; Daisy",
          "weed:10": "Boraginaceae; Borage/forget-me-not",
          "weed:11": "Brassicaceae; Mustards/cabbage",
          "weed:12": "Bruniaceae; Coffee bush",
          "weed:13": "Cannabis; Hemp",
          "weed:14": "Caryophyllaceae; Carnation family",
          "weed:15": "Chenopodiaceae; Goosefoot",
          "weed:16": "Crassulaceae; Pigmyweeds/stonecrops",
          "weed:17": "Cyperaceae; Sedge",
          "weed:18": "Ericaceae; Erica",
          "weed:19": "Erodium; Storksbill",
          "weed:20": "Euphorbiaceae; Spurges",
          "weed:21": "Gentianaceae; Gentians",
          "weed:22": "Geraniaceae; Pelargonium",
          "weed:23": "Helianthus; Sunflower",
          "weed:24": "Iridaceae; Iris",
          "weed:25": "Juncus; Rush",
          "weed:26": "Lamiaceae; Mint",
          "weed:27": "Liliaceae; Lily",
          "weed:28": "Loranthaceae; Mistletoe",
          "weed:29": "Malvaceae; Mallows",
          "weed:30": "Oenotheracea; E. primrose",
          "weed:31": "Oxalidaceae; Sorrel",
          "weed:32": "Parietaria; Pellitory-of-the-wall",
          "weed:33": "Persicaria; Knotweed",
          "weed:34": "Plantaginaceae; Plantain",
          "weed:35": "Polygonaceae; Buckwheats",
          "weed:36": "Polypodiaceae; Fern",
          "weed:37": "Proteaceae; Protea",
          "weed:38": "Ranunculaceae; Buttercups",
          "weed:39": "Restionaceae; Reed",
          "weed:40": "Rosaceae; Rose",
          "weed:41": "Rumex; Sorrel",
          "weed:42": "Rutaceae; Citrus/buchu",
          "weed:43": "Saxifraga; Rockfoils",
          "weed:44": "Scrophulariaceae; Figworts",
          "weed:45": "Solanaceae; Nightshade",
          "weed:46": "Stoebe-type; Slangbos",
          "weed:47": "Taraxacum; Dandelion",
          "weed:48": "Theylepteris; Fern",
          "weed:49": "Thymelaceae; Mezereum",
          "weed:50": "Typhaceae; Bullrush",
          "weed:51": "Umbelliferae; see Apiaceae",
          "weed:52": "Urticaceae; Nettle",
          "weed:53": "Zygophyllaceae; Caltrops",
          "weed:54": "Unidentified Pollen"
        }
      };
    }
  });

  // netlify/functions/lib/grid-adapter.js
  var require_grid_adapter = __commonJS({
    "netlify/functions/lib/grid-adapter.js"(exports, module) {
      var SCHEMA = require_grid_schema();
      var { conversionFactor, toConcentration, methodLabel } = require_conversion();
      var CATEGORY = {
        1: "Tree pollen",
        2: "Grass pollen",
        3: "Weed and herb pollen",
        4: "Fungal spore",
        5: "Other biological particle",
        9: "Unidentified"
      };
      var DAY_MS = 864e5;
      var PENDING_REASON = "5";
      var blank = (v) => v === void 0 || v === null || String(v).trim() === "";
      function normaliseDate(raw) {
        if (blank(raw)) return null;
        const s = String(raw).trim().slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        const m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
        if (m) return `${m[3]}-${String(m[2]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`;
        const d = new Date(s);
        return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
      }
      var addDays = (isoDate, n) => new Date(Date.parse(isoDate + "T00:00:00Z") + n * DAY_MS).toISOString().slice(0, 10);
      function transformGrid(records, opts = {}) {
        const factor = conversionFactor(opts.conversionFactor);
        const dataset = opts.dataset || "prospective";
        const datasetLabel = opts.datasetLabel || "Prospective";
        const diagnostics = {
          dataset,
          datasetLabel,
          schema: "grid",
          instrument: SCHEMA.instrument,
          gridDimensions: SCHEMA.dimensions,
          recordsSeen: 0,
          weeksRead: 0,
          dayCellsRead: 0,
          taxonRowsUsed: 0,
          daysSampled: 0,
          daysNotSampled: 0,
          daysPendingRead: 0,
          rowsMissingStartDate: 0,
          rowsMissingTaxon: 0,
          rowsMissingSite: 0,
          unmappedTaxonCodes: [],
          duplicateTaxonSameWeek: [],
          duplicateSiteDayAcrossRecords: [],
          derivedFromRawCount: 0,
          storedVsDerivedRows: 0,
          storedVsDerivedMeanAbsDiff: null,
          notFoundTreatedAsZero: 0,
          conversionFactorUsed: factor,
          instrumentFactor: SCHEMA.instrumentFactor,
          noSampleReasonCounts: {}
        };
        const out = /* @__PURE__ */ new Map();
        const seenIn = /* @__PURE__ */ new Map();
        const taxaSeen = /* @__PURE__ */ new Map();
        const unmapped = /* @__PURE__ */ new Set();
        let diffSum = 0;
        for (const rec of records) {
          if (rec.redcap_repeat_instrument) continue;
          diagnostics.recordsSeen++;
          if (blank(rec[SCHEMA.header.site])) {
            diagnostics.rowsMissingSite++;
            continue;
          }
          const siteCode = String(rec[SCHEMA.header.site]).trim();
          const site = SCHEMA.siteChoices[siteCode] || `Site ${siteCode}`;
          const start = normaliseDate(rec[SCHEMA.header.startDate]);
          if (!start) {
            diagnostics.rowsMissingStartDate++;
            continue;
          }
          diagnostics.weeksRead++;
          const weekNumber = blank(rec[SCHEMA.header.weekNumber]) ? null : Number(rec[SCHEMA.header.weekNumber]);
          const weekNotes = blank(rec[SCHEMA.header.notes]) ? null : String(rec[SCHEMA.header.notes]).trim();
          const dayInfo = /* @__PURE__ */ new Map();
          for (const d of SCHEMA.days) {
            const stored = d.date && d.date !== SCHEMA.header.startDate ? normaliseDate(rec[d.date]) : null;
            const date = d.n === 1 ? start : stored || addDays(start, d.n - 1);
            const sampledRaw = d.sampled ? rec[d.sampled] : "1";
            const notSampled = String(sampledRaw) === "0";
            const reasonCode = d.noSampleReason && !blank(rec[d.noSampleReason]) ? String(rec[d.noSampleReason]).trim() : null;
            const pending = notSampled && reasonCode === PENDING_REASON;
            if (notSampled) {
              diagnostics.daysNotSampled++;
              if (pending) diagnostics.daysPendingRead++;
              if (reasonCode) {
                const label = SCHEMA.noSampleChoices[reasonCode] || `Reason ${reasonCode}`;
                diagnostics.noSampleReasonCounts[label] = (diagnostics.noSampleReasonCounts[label] || 0) + 1;
              }
            } else {
              diagnostics.daysSampled++;
            }
            dayInfo.set(d.n, { date, notSampled, reasonCode, pending });
          }
          for (const [dn, info] of dayInfo) {
            const key = `${site}|${info.date}`;
            if (out.has(key) && seenIn.get(key) !== rec.record_id) {
              diagnostics.duplicateSiteDayAcrossRecords.push(
                { site, date: info.date, records: [seenIn.get(key), rec.record_id] }
              );
              continue;
            }
            if (!out.has(key)) {
              out.set(key, {
                site,
                date: info.date,
                dataset,
                datasetLabel,
                status: info.notSampled ? 3 : 1,
                // The grid records no sampling hours, so a sampled day is taken as a full day.
                validHours: info.notSampled ? 0 : 24,
                reason: info.reasonCode ? Number(info.reasonCode) : null,
                reasonLabel: info.reasonCode ? SCHEMA.noSampleChoices[info.reasonCode] || null : null,
                pendingRead: info.pending,
                weekNumber,
                weekNotes,
                methodVersion: methodLabel("prospective grid", factor),
                conversionFactor: factor,
                qcStatus: blank(rec[SCHEMA.header.qcDate]) ? null : 1,
                releaseStatus: blank(rec[SCHEMA.header.qcDate]) ? 1 : 2,
                sourceRecordId: rec.record_id,
                counts: {},
                raw: {}
              });
              seenIn.set(key, rec.record_id);
            }
          }
          const seenTaxaThisWeek = /* @__PURE__ */ new Set();
          for (const row of SCHEMA.rows) {
            const catCode = rec[row.category];
            if (blank(catCode)) continue;
            const taxonField = row.taxon[String(catCode)];
            const taxonCode = taxonField ? rec[taxonField] : void 0;
            if (blank(taxonCode)) {
              diagnostics.rowsMissingTaxon++;
              continue;
            }
            const legacyKey = `${SCHEMA.categoryKey[String(catCode)]}:${String(taxonCode).trim()}`;
            const v2 = SCHEMA.legacyTaxonToV2[legacyKey];
            if (!v2) {
              unmapped.add(legacyKey);
              continue;
            }
            if (seenTaxaThisWeek.has(v2)) {
              diagnostics.duplicateTaxonSameWeek.push(
                { site, weekStart: start, taxon: SCHEMA.taxonLabels[legacyKey] || legacyKey }
              );
            }
            seenTaxaThisWeek.add(v2);
            diagnostics.taxonRowsUsed++;
            if (!taxaSeen.has(v2)) {
              const label = SCHEMA.taxonLabels[legacyKey] || String(v2);
              const [sci, common] = label.includes(";") ? label.split(";").map((x) => x.trim()) : [label.trim(), ""];
              taxaSeen.set(v2, { code: v2, sci, common, category: Math.floor(v2 / 1e3) });
            }
            for (const d of SCHEMA.days) {
              const info = dayInfo.get(d.n);
              if (!info || info.notSampled) continue;
              const ticked = row.daysFound ? String(rec[`${row.daysFound}___${d.n}`]) === "1" : true;
              const rawVal = rec[row.raw[d.n]];
              if (blank(rawVal)) {
                if (ticked) diagnostics.dayCellsRead++;
                else diagnostics.notFoundTreatedAsZero++;
                continue;
              }
              diagnostics.dayCellsRead++;
              const rawCount = Number(rawVal);
              if (!Number.isFinite(rawCount)) continue;
              const conc = toConcentration(rawCount, factor);
              const stored = rec[row.converted[d.n]];
              if (!blank(stored) && Number.isFinite(Number(stored))) {
                diagnostics.storedVsDerivedRows++;
                diffSum += Math.abs(Number(stored) - conc);
              }
              diagnostics.derivedFromRawCount++;
              const obs = out.get(`${site}|${info.date}`);
              if (!obs) continue;
              obs.counts[v2] = (obs.counts[v2] || 0) + conc;
              obs.raw[v2] = (obs.raw[v2] || 0) + rawCount;
            }
          }
        }
        diagnostics.storedVsDerivedMeanAbsDiff = diagnostics.storedVsDerivedRows ? Math.round(1e3 * diffSum / diagnostics.storedVsDerivedRows) / 1e3 : null;
        diagnostics.unmappedTaxonCodes = [...unmapped].sort();
        diagnostics.duplicateTaxonSameWeek = diagnostics.duplicateTaxonSameWeek.slice(0, 50);
        diagnostics.duplicateSiteDayAcrossRecords = diagnostics.duplicateSiteDayAcrossRecords.slice(0, 50);
        const observations = [...out.values()].sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
        diagnostics.siteDaysProduced = observations.length;
        return {
          payload: {
            source: "redcap",
            dataset,
            datasetLabel,
            schema: "grid",
            generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
            provisional: true,
            completenessKnown: true,
            conversionFactor: factor,
            provisionalReason: `${datasetLabel}: converted counts are derived as raw count x ${factor}. The grid records neither measured flow rate nor valid sampling hours, so the factor is a network convention rather than a measured value and a part-day reads as a full day.`,
            sites: [...new Set(observations.map((o) => o.site))].sort(),
            categories: CATEGORY,
            taxa: [...taxaSeen.values()].sort((a, b) => a.code - b.code),
            observations
          },
          diagnostics
        };
      }
      function looksGrid(records) {
        if (!records.length) return false;
        const keys = /* @__PURE__ */ new Set();
        for (const r of records.slice(0, 25)) for (const k in r) keys.add(k);
        return keys.has("wk_site") || keys.has("wk_startdate") || [...keys].some((k) => /^wk_d\d+r\d+$/.test(k));
      }
      module.exports = { transformGrid, looksGrid, SCHEMA };
    }
  });

  // netlify/functions/lib/legacy-schema.json
  var require_legacy_schema = __commonJS({
    "netlify/functions/lib/legacy-schema.json"(exports, module) {
      module.exports = {
        generatedFrom: "SAPNETPollenCountProspective_DataDictionary_2026-08-22.csv",
        generatedAt: "2026-08-24T13:10:14.184Z",
        note: "Field map for the legacy seven-day SAPNET instrument. Regenerate with scripts/build-legacy-map.mjs if the REDCap dictionary changes.",
        fixedConversionFactor: 0.72,
        categoryFieldStems: {
          "1": "fungalspores",
          "2": "grass",
          "3": "trees",
          "4": "weeds"
        },
        siteChoices: {
          "1": "Cape Town",
          "2": "Bloemfontein",
          "3": "Durban",
          "4": "George",
          "5": "Gqeberha",
          "6": "JHB Central",
          "7": "Kimberley",
          "8": "Pretoria"
        },
        categoryChoices: {
          "1": "Fungal Spores",
          "2": "Grass",
          "3": "Trees",
          "4": "Weeds"
        },
        legacyTaxonToV2: {
          "tree:1": 1001,
          "tree:2": 1002,
          "tree:3": 1003,
          "tree:4": 1004,
          "tree:5": 1005,
          "tree:6": 1006,
          "tree:7": 1007,
          "tree:8": 1008,
          "tree:9": 1009,
          "tree:11": 1010,
          "tree:10": 1011,
          "tree:12": 1012,
          "tree:13": 1013,
          "tree:14": 1014,
          "tree:15": 1015,
          "tree:16": 1016,
          "tree:17": 1017,
          "tree:18": 1018,
          "tree:19": 1019,
          "tree:20": 1020,
          "tree:21": 1021,
          "tree:22": 1022,
          "tree:23": 1023,
          "tree:24": 1024,
          "tree:25": 1025,
          "tree:26": 1026,
          "tree:27": 1027,
          "tree:28": 1028,
          "tree:29": 1029,
          "tree:30": 1030,
          "tree:31": 1031,
          "tree:32": 1032,
          "tree:33": 1033,
          "tree:34": 1034,
          "tree:35": 1035,
          "tree:36": 1036,
          "tree:37": 1037,
          "tree:38": 1038,
          "tree:39": 1039,
          "tree:40": 1040,
          "tree:41": 1041,
          "tree:42": 1042,
          "tree:43": 1043,
          "tree:44": 1044,
          "tree:45": 1045,
          "tree:46": 1046,
          "tree:47": 1047,
          "tree:48": 1048,
          "tree:49": 1049,
          "tree:50": 1050,
          "tree:51": 1051,
          "tree:52": 1052,
          "tree:53": 1053,
          "grass:1": 2001,
          "grass:2": 2002,
          "weed:1": 3001,
          "weed:2": 3002,
          "weed:3": 3003,
          "weed:4": 3004,
          "weed:5": 3005,
          "weed:6": 3006,
          "weed:7": 3007,
          "weed:8": 3008,
          "weed:9": 3009,
          "weed:10": 3010,
          "weed:11": 3011,
          "weed:12": 3012,
          "weed:13": 3013,
          "weed:14": 3014,
          "weed:15": 3015,
          "weed:16": 3016,
          "weed:17": 3017,
          "weed:18": 3018,
          "weed:19": 3019,
          "weed:20": 3020,
          "weed:21": 3021,
          "weed:22": 3022,
          "weed:23": 3023,
          "weed:24": 3024,
          "weed:25": 3025,
          "weed:26": 3026,
          "weed:27": 3027,
          "weed:28": 3028,
          "weed:29": 3029,
          "weed:30": 3030,
          "weed:31": 3031,
          "weed:32": 3032,
          "weed:33": 3033,
          "weed:34": 3034,
          "weed:35": 3035,
          "weed:37": 3036,
          "weed:38": 3037,
          "weed:39": 3038,
          "weed:40": 3039,
          "weed:41": 3040,
          "weed:42": 3041,
          "weed:43": 3042,
          "weed:44": 3043,
          "weed:45": 3044,
          "weed:46": 3045,
          "weed:47": 3046,
          "weed:49": 3047,
          "weed:50": 3048,
          "weed:52": 3049,
          "weed:53": 3050,
          "fungal:1": 4001,
          "fungal:3": 4002,
          "fungal:4": 4003,
          "fungal:5": 4004,
          "fungal:6": 4005,
          "fungal:7": 4006,
          "fungal:8": 4007,
          "fungal:9": 4008,
          "fungal:10": 4009,
          "fungal:11": 4010,
          "fungal:12": 4011,
          "fungal:13": 4012,
          "fungal:14": 4013,
          "fungal:18": 4014,
          "fungal:15": 4015,
          "fungal:16": 4016,
          "fungal:17": 4017,
          "fungal:20": 4018,
          "fungal:21": 4019,
          "fungal:22": 4020,
          "fungal:23": 4021,
          "fungal:24": 4022,
          "fungal:25": 4023,
          "fungal:27": 4024,
          "fungal:26": 4025,
          "fungal:29": 4026,
          "fungal:31": 4027,
          "fungal:32": 4028,
          "fungal:34": 4029,
          "fungal:35": 4030,
          "fungal:36": 4031,
          "fungal:38": 4032,
          "fungal:28": 4033,
          "fungal:37": 4999,
          "fungal:2": 5001,
          "fungal:19": 5002,
          "weed:36": 5003,
          "weed:48": 5004,
          "grass:3": 9001,
          "tree:54": 9001,
          "weed:54": 9001,
          "fungal:33": 4016,
          "fungal:30": 4027,
          "weed:51": 3006
        },
        legacyTaxonLabels: {
          "fungal:1": "Alternaria",
          "fungal:2": "Algae",
          "fungal:3": "Arthrinium",
          "fungal:4": "Ascospores",
          "fungal:5": "Aspergillus/Penicillium",
          "fungal:6": "Basidiospores",
          "fungal:7": "Beltrania",
          "fungal:8": "Bispora",
          "fungal:9": "Botryodiplodia",
          "fungal:10": "Ceratosporiella",
          "fungal:11": "Chaetomium",
          "fungal:12": "Cladosporium",
          "fungal:13": "Curvularia",
          "fungal:14": "Epicoccum",
          "fungal:15": "Fusarium",
          "fungal:16": "Helminthosporium/Drechslera",
          "fungal:17": "Leptosphaeria",
          "fungal:18": "Mildew",
          "fungal:19": "Moss",
          "fungal:20": "Nigrospora",
          "fungal:21": "Periconia",
          "fungal:22": "Pithomyces",
          "fungal:23": "Pleospora",
          "fungal:24": "Polythrincium",
          "fungal:25": "Puccinia",
          "fungal:26": "Rhizopus",
          "fungal:27": "Rusts",
          "fungal:28": "Smuts",
          "fungal:29": "Spegazzinia",
          "fungal:30": "Sporormia",
          "fungal:31": "Sporormiella",
          "fungal:32": "Stemphyllium",
          "fungal:33": "Helminthosporium",
          "fungal:34": "Tetraploa",
          "fungal:35": "Torula",
          "fungal:36": "Trichonis",
          "fungal:37": "Unidentified Fungal Spores",
          "fungal:38": "Ulocladium",
          "grass:1": "Poaceae; Grass",
          "grass:2": "Zea mays; Maize",
          "grass:3": "Unidentified Pollen",
          "tree:1": "Acacia-type; Acacia",
          "tree:2": "Acer; Maple",
          "tree:3": "Anacardiaceae; Sumac",
          "tree:4": "Araucariaceae; Monkey puzzle",
          "tree:5": "Arecaceae; Palm",
          "tree:6": "Betula; Birch",
          "tree:7": "Buddleja; False olive",
          "tree:8": "Carpinus betulus; European hornbeam",
          "tree:9": "Carpinus orientalis-ostrya type; Oriental hornbeam",
          "tree:10": "Casuarina; Australian pine",
          "tree:11": "Carya; Pecan",
          "tree:12": "Cedrus; Cedar",
          "tree:13": "Celtis; Hackberry",
          "tree:14": "Citrus; Lemon",
          "tree:15": "Combretaceae; Bushwillow",
          "tree:16": "Cupressaceae; Cypress",
          "tree:17": "Delonix; Flamboyant tree",
          "tree:18": "Dodonaea; Sand olive",
          "tree:19": "Ebenaceae; Ebony/Persimmon",
          "tree:20": "Erythrina; Coral tree",
          "tree:21": "Euclea; Guarri",
          "tree:22": "Fabaceae; Pea family",
          "tree:23": "Fagus; Beech",
          "tree:24": "Fraxinus; Ash",
          "tree:25": "Hippocastinaceae; Chestnut",
          "tree:26": "Ilex; Cape holly",
          "tree:27": "Jacaranda; Jacaranda",
          "tree:28": "Juglandaceae; Walnut",
          "tree:29": "Larix; Larch",
          "tree:30": "Ligustrum; Privet",
          "tree:31": "Liquidambar; Sweetgum",
          "tree:32": "Melia; Syringa",
          "tree:33": "Mimusops; Red milkwood",
          "tree:34": "Moraceae; Mulberry",
          "tree:35": "Morella/Myricaceae; Waxberry",
          "tree:36": "Myrtaceae; Eucalyptus",
          "tree:37": "Nuxia sp; Forest elder",
          "tree:38": "Oleaceae; Olive",
          "tree:39": "Picea; Spruce",
          "tree:40": "Pinus; Pine",
          "tree:41": "Platanus; Plane",
          "tree:42": "Podocarpus; Yellowwood",
          "tree:43": "Populus; Poplar",
          "tree:44": "Prosopis; Mesquite",
          "tree:45": "Quercus; Oak",
          "tree:46": "Rhamnaceae; Buckthorns",
          "tree:47": "Rhus/Searsia; Karee",
          "tree:48": "Salix; Willow",
          "tree:49": "Sapotaceae; Star apple",
          "tree:50": "Schinus; Pepper tree",
          "tree:51": "Sclerocarya; Marula",
          "tree:52": "Tiliaceae; Lindens",
          "tree:53": "Ulmaceae; Elm",
          "tree:54": "Unidentified Pollen",
          "weed:1": "Aizoaceae; Ice plants",
          "weed:2": "Amaranthus; Pigweed",
          "weed:3": "Amaryllidaceae; Lily",
          "weed:4": "Ambrosia; Ragweed",
          "weed:5": "Anthospermum; Katstert",
          "weed:6": "Apiaceae; Carrot/celery",
          "weed:7": "Artemisia; Mugwort",
          "weed:8": "Asphodelaceae; Aloe",
          "weed:9": "Asteraceae; Daisy",
          "weed:10": "Boraginaceae; Borage/forget-me-not",
          "weed:11": "Brassicaceae; Mustards/cabbage",
          "weed:12": "Bruniaceae; Coffee bush",
          "weed:13": "Cannabis; Hemp",
          "weed:14": "Caryophyllaceae; Carnation family",
          "weed:15": "Chenopodiaceae; Goosefoot",
          "weed:16": "Crassulaceae; Pigmyweeds/stonecrops",
          "weed:17": "Cyperaceae; Sedge",
          "weed:18": "Ericaceae; Erica",
          "weed:19": "Erodium; Storksbill",
          "weed:20": "Euphorbiaceae; Spurges",
          "weed:21": "Gentianaceae; Gentians",
          "weed:22": "Geraniaceae; Pelargonium",
          "weed:23": "Helianthus; Sunflower",
          "weed:24": "Iridaceae; Iris",
          "weed:25": "Juncus; Rush",
          "weed:26": "Lamiaceae; Mint",
          "weed:27": "Liliaceae; Lily",
          "weed:28": "Loranthaceae; Mistletoe",
          "weed:29": "Malvaceae; Mallows",
          "weed:30": "Oenotheracea; E. primrose",
          "weed:31": "Oxalidaceae; Sorrel",
          "weed:32": "Parietaria; Pellitory-of-the-wall",
          "weed:33": "Persicaria; Knotweed",
          "weed:34": "Plantaginaceae; Plantain",
          "weed:35": "Polygonaceae; Buckwheats",
          "weed:36": "Polypodiaceae; Fern",
          "weed:37": "Proteaceae; Protea",
          "weed:38": "Ranunculaceae; Buttercups",
          "weed:39": "Restionaceae; Reed",
          "weed:40": "Rosaceae; Rose",
          "weed:41": "Rumex; Sorrel",
          "weed:42": "Rutaceae; Citrus/buchu",
          "weed:43": "Saxifraga; Rockfoils",
          "weed:44": "Scrophulariaceae; Figworts",
          "weed:45": "Solanaceae; Nightshade",
          "weed:46": "Stoebe-type; Slangbos",
          "weed:47": "Taraxacum; Dandelion",
          "weed:48": "Theylepteris; Fern",
          "weed:49": "Thymelaceae; Mezereum",
          "weed:50": "Typhaceae; Bullrush",
          "weed:51": "Umbelliferae; see Apiaceae",
          "weed:52": "Urticaceae; Nettle",
          "weed:53": "Zygophyllaceae; Caltrops",
          "weed:54": "Unidentified Pollen"
        },
        days: [
          {
            day: 1,
            site: "site1",
            date: "date1",
            week: "weeknumber1",
            collected: "pollenyesno1",
            reason: "nopollendatareason1",
            comments: "comments_v2",
            capturedBy: "capturedby2_v2",
            qcBy: "qcby2_v2",
            slots: [
              {
                n: 1,
                category: "category1",
                count: "count1",
                ccount: "ccount1",
                taxon: {
                  "1": "fungalspores1",
                  "2": "grass1",
                  "3": "trees1",
                  "4": "weeds1"
                }
              },
              {
                n: 2,
                category: "category2",
                count: "count2",
                ccount: "ccount2",
                taxon: {
                  "1": "fungalspores2",
                  "2": "grass2",
                  "3": "trees2",
                  "4": "weeds2"
                }
              },
              {
                n: 3,
                category: "category3",
                count: "count3",
                ccount: "ccount3",
                taxon: {
                  "1": "fungalspores3",
                  "2": "grass3",
                  "3": "trees3",
                  "4": "weeds3"
                }
              },
              {
                n: 4,
                category: "category4",
                count: "count4",
                ccount: "ccount4",
                taxon: {
                  "1": "fungalspores4",
                  "2": "grass4",
                  "3": "trees4",
                  "4": "weeds4"
                }
              },
              {
                n: 5,
                category: "category5",
                count: "count5",
                ccount: "ccount5",
                taxon: {
                  "1": "fungalspores5",
                  "2": "grass5",
                  "3": "trees5",
                  "4": "weeds5"
                }
              },
              {
                n: 6,
                category: "category6",
                count: "count6",
                ccount: "ccount6",
                taxon: {
                  "1": "fungalspores6",
                  "2": "grass6",
                  "3": "trees6",
                  "4": "weeds6"
                }
              },
              {
                n: 7,
                category: "category7",
                count: "count7",
                ccount: "ccount7",
                taxon: {
                  "1": "fungalspores7",
                  "2": "grass7",
                  "3": "trees7",
                  "4": "weeds7"
                }
              },
              {
                n: 8,
                category: "category8",
                count: "count8",
                ccount: "ccount8",
                taxon: {
                  "1": "fungalspores8",
                  "2": "grass8",
                  "3": "trees8",
                  "4": "weeds8"
                }
              },
              {
                n: 9,
                category: "category9",
                count: "count9",
                ccount: "ccount9",
                taxon: {
                  "1": "fungalspores9",
                  "2": "grass9",
                  "3": "trees9",
                  "4": "weeds9"
                }
              },
              {
                n: 10,
                category: "category10",
                count: "count10",
                ccount: "ccount10",
                taxon: {
                  "1": "fungalspores10",
                  "2": "grass10",
                  "3": "trees10",
                  "4": "weeds10"
                }
              },
              {
                n: 11,
                category: "category11",
                count: "count11",
                ccount: "ccount11",
                taxon: {
                  "1": "fungalspores11",
                  "2": "grass11",
                  "3": "trees11",
                  "4": "weeds11"
                }
              },
              {
                n: 12,
                category: "category12",
                count: "count12",
                ccount: "ccount12",
                taxon: {
                  "1": "fungalspores12",
                  "2": "grass12",
                  "3": "trees12",
                  "4": "weeds12"
                }
              },
              {
                n: 13,
                category: "category13",
                count: "count13",
                ccount: "ccount13",
                taxon: {
                  "1": "fungalspores13",
                  "2": "grass13",
                  "3": "trees13",
                  "4": "weeds13"
                }
              },
              {
                n: 14,
                category: "category14",
                count: "count14",
                ccount: "ccount14",
                taxon: {
                  "1": "fungalspores14",
                  "2": "grass14",
                  "3": "trees14",
                  "4": "weeds14"
                }
              },
              {
                n: 15,
                category: "category15",
                count: "count15",
                ccount: "ccount15",
                taxon: {
                  "1": "fungalspores15",
                  "2": "grass15",
                  "3": "trees15",
                  "4": "weeds15"
                }
              },
              {
                n: 16,
                category: "category16",
                count: "count16",
                ccount: "ccount16",
                taxon: {
                  "1": "fungalspores16",
                  "2": "grass16",
                  "3": "trees16",
                  "4": "weeds16"
                }
              },
              {
                n: 17,
                category: "category17",
                count: "count17",
                ccount: "ccount17",
                taxon: {
                  "1": "fungalspores17",
                  "2": "grass17",
                  "3": "trees17",
                  "4": "weeds17"
                }
              },
              {
                n: 18,
                category: "category18",
                count: "count18",
                ccount: "ccount18",
                taxon: {
                  "1": "fungalspores18",
                  "2": "grass18",
                  "3": "trees18",
                  "4": "weeds18"
                }
              },
              {
                n: 19,
                category: "category19",
                count: "count19",
                ccount: "ccount19",
                taxon: {
                  "1": "fungalspores19",
                  "2": "grass19",
                  "3": "trees19",
                  "4": "weeds19"
                }
              },
              {
                n: 20,
                category: "category20",
                count: "count20",
                ccount: "ccount20",
                taxon: {
                  "1": "fungalspores20",
                  "2": "grass20",
                  "3": "trees20",
                  "4": "weeds20"
                }
              }
            ]
          },
          {
            day: 2,
            site: "site1_v2",
            date: "date1_v2",
            week: "weeknumber1_v2",
            collected: "pollenyesno1_v2",
            reason: "nopollendatareason1_v2",
            comments: "comments_v2_v2",
            capturedBy: "capturedby2_v2_v2",
            qcBy: "qcby2_v2_v2",
            slots: [
              {
                n: 1,
                category: "category1_v2",
                count: "count1_v2",
                ccount: "ccount1_v2",
                taxon: {
                  "1": "fungalspores1_v2",
                  "2": "grass1_v2",
                  "3": "trees1_v2",
                  "4": "weeds1_v2"
                }
              },
              {
                n: 2,
                category: "category2_v2",
                count: "count2_v2",
                ccount: "ccount2_v2",
                taxon: {
                  "1": "fungalspores2_v2",
                  "2": "grass2_v2",
                  "3": "trees2_v2",
                  "4": "weeds2_v2"
                }
              },
              {
                n: 3,
                category: "category3_v2",
                count: "count3_v2",
                ccount: "ccount3_v2",
                taxon: {
                  "1": "fungalspores3_v2",
                  "2": "grass3_v2",
                  "3": "trees3_v2",
                  "4": "weeds3_v2"
                }
              },
              {
                n: 4,
                category: "category4_v2",
                count: "count4_v2",
                ccount: "ccount4_v2",
                taxon: {
                  "1": "fungalspores4_v2",
                  "2": "grass4_v2",
                  "3": "trees4_v2",
                  "4": "weeds4_v2"
                }
              },
              {
                n: 5,
                category: "category5_v2",
                count: "count5_v2",
                ccount: "ccount5_v2",
                taxon: {
                  "1": "fungalspores5_v2",
                  "2": "grass5_v2",
                  "3": "trees5_v2",
                  "4": "weeds5_v2"
                }
              },
              {
                n: 6,
                category: "category6_v2",
                count: "count6_v2",
                ccount: "ccount6_v2",
                taxon: {
                  "1": "fungalspores6_v2",
                  "2": "grass6_v2",
                  "3": "trees6_v2",
                  "4": "weeds6_v2"
                }
              },
              {
                n: 7,
                category: "category7_v2",
                count: "count7_v2",
                ccount: "ccount7_v2",
                taxon: {
                  "1": "fungalspores7_v2",
                  "2": "grass7_v2",
                  "3": "trees7_v2",
                  "4": "weeds7_v2"
                }
              },
              {
                n: 8,
                category: "category8_v2",
                count: "count8_v2",
                ccount: "ccount8_v2",
                taxon: {
                  "1": "fungalspores8_v2",
                  "2": "grass8_v2",
                  "3": "trees8_v2",
                  "4": "weeds8_v2"
                }
              },
              {
                n: 9,
                category: "category9_v2",
                count: "count9_v2",
                ccount: "ccount9_v2",
                taxon: {
                  "1": "fungalspores9_v2",
                  "2": "grass9_v2",
                  "3": "trees9_v2",
                  "4": "weeds9_v2"
                }
              },
              {
                n: 10,
                category: "category10_v2",
                count: "count10_v2",
                ccount: "ccount10_v2",
                taxon: {
                  "1": "fungalspores10_v2",
                  "2": "grass10_v2",
                  "3": "trees10_v2",
                  "4": "weeds10_v2"
                }
              },
              {
                n: 11,
                category: "category11_v2",
                count: "count11_v2",
                ccount: "ccount11_v2",
                taxon: {
                  "1": "fungalspores11_v2",
                  "2": "grass11_v2",
                  "3": "trees11_v2",
                  "4": "weeds11_v2"
                }
              },
              {
                n: 12,
                category: "category12_v2",
                count: "count12_v2",
                ccount: "ccount12_v2",
                taxon: {
                  "1": "fungalspores12_v2",
                  "2": "grass12_v2",
                  "3": "trees12_v2",
                  "4": "weeds12_v2"
                }
              },
              {
                n: 13,
                category: "category13_v2",
                count: "count13_v2",
                ccount: "ccount13_v2",
                taxon: {
                  "1": "fungalspores13_v2",
                  "2": "grass13_v2",
                  "3": "trees13_v2",
                  "4": "weeds13_v2"
                }
              },
              {
                n: 14,
                category: "category14_v2",
                count: "count14_v2",
                ccount: "ccount14_v2",
                taxon: {
                  "1": "fungalspores14_v2",
                  "2": "grass14_v2",
                  "3": "trees14_v2",
                  "4": "weeds14_v2"
                }
              },
              {
                n: 15,
                category: "category15_v2",
                count: "count15_v2",
                ccount: "ccount15_v2",
                taxon: {
                  "1": "fungalspores15_v2",
                  "2": "grass15_v2",
                  "3": "trees15_v2",
                  "4": "weeds15_v2"
                }
              },
              {
                n: 16,
                category: "category16_v2",
                count: "count16_v2",
                ccount: "ccount16_v2",
                taxon: {
                  "1": "fungalspores16_v2",
                  "2": "grass16_v2",
                  "3": "trees16_v2",
                  "4": "weeds16_v2"
                }
              },
              {
                n: 17,
                category: "category17_v2",
                count: "count17_v2",
                ccount: "ccount17_v2",
                taxon: {
                  "1": "fungalspores17_v2",
                  "2": "grass17_v2",
                  "3": "trees17_v2",
                  "4": "weeds17_v2"
                }
              },
              {
                n: 18,
                category: "category18_v2",
                count: "count18_v2",
                ccount: "ccount18_v2",
                taxon: {
                  "1": "fungalspores18_v2",
                  "2": "grass18_v2",
                  "3": "trees18_v2",
                  "4": "weeds18_v2"
                }
              },
              {
                n: 19,
                category: "category19_v2",
                count: "count19_v2",
                ccount: "ccount19_v2",
                taxon: {
                  "1": "fungalspores19_v2",
                  "2": "grass19_v2",
                  "3": "trees19_v2",
                  "4": "weeds19_v2"
                }
              },
              {
                n: 20,
                category: "category20_v2",
                count: "count20_v2",
                ccount: "ccount20_v2",
                taxon: {
                  "1": "fungalspores20_v2",
                  "2": "grass20_v2",
                  "3": "trees20_v2",
                  "4": "weeds20_v2"
                }
              }
            ]
          },
          {
            day: 3,
            site: "site1_v2_v3",
            date: "date1_v2_v3",
            week: "weeknumber1_v2_v3",
            collected: "pollenyesno1_v2_v3",
            reason: "nopollendatareason1_v2_v3",
            comments: "comments_v2_v2_v3",
            capturedBy: "capturedby2_v2_v2_v3",
            qcBy: "qcby2_v2_v2_v3",
            slots: [
              {
                n: 1,
                category: "category1_v2_v3",
                count: "count1_v2_v3",
                ccount: "ccount1_v2_v3",
                taxon: {
                  "1": "fungalspores1_v2_v3",
                  "2": "grass1_v2_v3",
                  "3": "trees1_v2_v3",
                  "4": "weeds1_v2_v3"
                }
              },
              {
                n: 2,
                category: "category2_v2_v3",
                count: "count2_v2_v3",
                ccount: "ccount2_v2_v3",
                taxon: {
                  "1": "fungalspores2_v2_v3",
                  "2": "grass2_v2_v3",
                  "3": "trees2_v2_v3",
                  "4": "weeds2_v2_v3"
                }
              },
              {
                n: 3,
                category: "category3_v2_v3",
                count: "count3_v2_v3",
                ccount: "ccount3_v2_v3",
                taxon: {
                  "1": "fungalspores3_v2_v3",
                  "2": "grass3_v2_v3",
                  "3": "trees3_v2_v3",
                  "4": "weeds3_v2_v3"
                }
              },
              {
                n: 4,
                category: "category4_v2_v3",
                count: "count4_v2_v3",
                ccount: "ccount4_v2_v3",
                taxon: {
                  "1": "fungalspores4_v2_v3",
                  "2": "grass4_v2_v3",
                  "3": "trees4_v2_v3",
                  "4": "weeds4_v2_v3"
                }
              },
              {
                n: 5,
                category: "category5_v2_v3",
                count: "count5_v2_v3",
                ccount: "ccount5_v2_v3",
                taxon: {
                  "1": "fungalspores5_v2_v3",
                  "2": "grass5_v2_v3",
                  "3": "trees5_v2_v3",
                  "4": "weeds5_v2_v3"
                }
              },
              {
                n: 6,
                category: "category6_v2_v3",
                count: "count6_v2_v3",
                ccount: "ccount6_v2_v3",
                taxon: {
                  "1": "fungalspores6_v2_v3",
                  "2": "grass6_v2_v3",
                  "3": "trees6_v2_v3",
                  "4": "weeds6_v2_v3"
                }
              },
              {
                n: 7,
                category: "category7_v2_v3",
                count: "count7_v2_v3",
                ccount: "ccount7_v2_v3",
                taxon: {
                  "1": "fungalspores7_v2_v3",
                  "2": "grass7_v2_v3",
                  "3": "trees7_v2_v3",
                  "4": "weeds7_v2_v3"
                }
              },
              {
                n: 8,
                category: "category8_v2_v3",
                count: "count8_v2_v3",
                ccount: "ccount8_v2_v3",
                taxon: {
                  "1": "fungalspores8_v2_v3",
                  "2": "grass8_v2_v3",
                  "3": "trees8_v2_v3",
                  "4": "weeds8_v2_v3"
                }
              },
              {
                n: 9,
                category: "category9_v2_v3",
                count: "count9_v2_v3",
                ccount: "ccount9_v2_v3",
                taxon: {
                  "1": "fungalspores9_v2_v3",
                  "2": "grass9_v2_v3",
                  "3": "trees9_v2_v3",
                  "4": "weeds9_v2_v3"
                }
              },
              {
                n: 10,
                category: "category10_v2_v3",
                count: "count10_v2_v3",
                ccount: "ccount10_v2_v3",
                taxon: {
                  "1": "fungalspores10_v2_v3",
                  "2": "grass10_v2_v3",
                  "3": "trees10_v2_v3",
                  "4": "weeds10_v2_v3"
                }
              },
              {
                n: 11,
                category: "category11_v2_v3",
                count: "count11_v2_v3",
                ccount: "ccount11_v2_v3",
                taxon: {
                  "1": "fungalspores11_v2_v3",
                  "2": "grass11_v2_v3",
                  "3": "trees11_v2_v3",
                  "4": "weeds11_v2_v3"
                }
              },
              {
                n: 12,
                category: "category12_v2_v3",
                count: "count12_v2_v3",
                ccount: "ccount12_v2_v3",
                taxon: {
                  "1": "fungalspores12_v2_v3",
                  "2": "grass12_v2_v3",
                  "3": "trees12_v2_v3",
                  "4": "weeds12_v2_v3"
                }
              },
              {
                n: 13,
                category: "category13_v2_v3",
                count: "count13_v2_v3",
                ccount: "ccount13_v2_v3",
                taxon: {
                  "1": "fungalspores13_v2_v3",
                  "2": "grass13_v2_v3",
                  "3": "trees13_v2_v3",
                  "4": "weeds13_v2_v3"
                }
              },
              {
                n: 14,
                category: "category14_v2_v3",
                count: "count14_v2_v3",
                ccount: "ccount14_v2_v3",
                taxon: {
                  "1": "fungalspores14_v2_v3",
                  "2": "grass14_v2_v3",
                  "3": "trees14_v2_v3",
                  "4": "weeds14_v2_v3"
                }
              },
              {
                n: 15,
                category: "category15_v2_v3",
                count: "count15_v2_v3",
                ccount: "ccount15_v2_v3",
                taxon: {
                  "1": "fungalspores15_v2_v3",
                  "2": "grass15_v2_v3",
                  "3": "trees15_v2_v3",
                  "4": "weeds15_v2_v3"
                }
              },
              {
                n: 16,
                category: "category16_v2_v3",
                count: "count16_v2_v3",
                ccount: "ccount16_v2_v3",
                taxon: {
                  "1": "fungalspores16_v2_v3",
                  "2": "grass16_v2_v3",
                  "3": "trees16_v2_v3",
                  "4": "weeds16_v2_v3"
                }
              },
              {
                n: 17,
                category: "category17_v2_v3",
                count: "count17_v2_v3",
                ccount: "ccount17_v2_v3",
                taxon: {
                  "1": "fungalspores17_v2_v3",
                  "2": "grass17_v2_v3",
                  "3": "trees17_v2_v3",
                  "4": "weeds17_v2_v3"
                }
              },
              {
                n: 18,
                category: "category18_v2_v3",
                count: "count18_v2_v3",
                ccount: "ccount18_v2_v3",
                taxon: {
                  "1": "fungalspores18_v2_v3",
                  "2": "grass18_v2_v3",
                  "3": "trees18_v2_v3",
                  "4": "weeds18_v2_v3"
                }
              },
              {
                n: 19,
                category: "category19_v2_v3",
                count: "count19_v2_v3",
                ccount: "ccount19_v2_v3",
                taxon: {
                  "1": "fungalspores19_v2_v3",
                  "2": "grass19_v2_v3",
                  "3": "trees19_v2_v3",
                  "4": "weeds19_v2_v3"
                }
              },
              {
                n: 20,
                category: "category20_v2_v3",
                count: "count20_v2_v3",
                ccount: "ccount20_v2_v3",
                taxon: {
                  "1": "fungalspores20_v2_v3",
                  "2": "grass20_v2_v3",
                  "3": "trees20_v2_v3",
                  "4": "weeds20_v2_v3"
                }
              }
            ]
          },
          {
            day: 4,
            site: "site1_v2_v3_v4",
            date: "date1_v2_v3_v4",
            week: "weeknumber1_v2_v3_v4",
            collected: "pollenyesno1_v2_v3_v4",
            reason: "nopollendatareason1_v2_v3_v4",
            comments: "comments_v2_v2_v3_v4",
            capturedBy: "capturedby2_v2_v2_v3_v4",
            qcBy: "qcby2_v2_v2_v3_v4",
            slots: [
              {
                n: 1,
                category: "category1_v2_v3_v4",
                count: "count1_v2_v3_v4",
                ccount: "ccount1_v2_v3_v4",
                taxon: {
                  "1": "fungalspores1_v2_v3_v4",
                  "2": "grass1_v2_v3_v4",
                  "3": "trees1_v2_v3_v4",
                  "4": "weeds1_v2_v3_v4"
                }
              },
              {
                n: 2,
                category: "category2_v2_v3_v4",
                count: "count2_v2_v3_v4",
                ccount: "ccount2_v2_v3_v4",
                taxon: {
                  "1": "fungalspores2_v2_v3_v4",
                  "2": "grass2_v2_v3_v4",
                  "3": "trees2_v2_v3_v4",
                  "4": "weeds2_v2_v3_v4"
                }
              },
              {
                n: 3,
                category: "category3_v2_v3_v4",
                count: "count3_v2_v3_v4",
                ccount: "ccount3_v2_v3_v4",
                taxon: {
                  "1": "fungalspores3_v2_v3_v4",
                  "2": "grass3_v2_v3_v4",
                  "3": "trees3_v2_v3_v4",
                  "4": "weeds3_v2_v3_v4"
                }
              },
              {
                n: 4,
                category: "category4_v2_v3_v4",
                count: "count4_v2_v3_v4",
                ccount: "ccount4_v2_v3_v4",
                taxon: {
                  "1": "fungalspores4_v2_v3_v4",
                  "2": "grass4_v2_v3_v4",
                  "3": "trees4_v2_v3_v4",
                  "4": "weeds4_v2_v3_v4"
                }
              },
              {
                n: 5,
                category: "category5_v2_v3_v4",
                count: "count5_v2_v3_v4",
                ccount: "ccount5_v2_v3_v4",
                taxon: {
                  "1": "fungalspores5_v2_v3_v4",
                  "2": "grass5_v2_v3_v4",
                  "3": "trees5_v2_v3_v4",
                  "4": "weeds5_v2_v3_v4"
                }
              },
              {
                n: 6,
                category: "category6_v2_v3_v4",
                count: "count6_v2_v3_v4",
                ccount: "ccount6_v2_v3_v4",
                taxon: {
                  "1": "fungalspores6_v2_v3_v4",
                  "2": "grass6_v2_v3_v4",
                  "3": "trees6_v2_v3_v4",
                  "4": "weeds6_v2_v3_v4"
                }
              },
              {
                n: 7,
                category: "category7_v2_v3_v4",
                count: "count7_v2_v3_v4",
                ccount: "ccount7_v2_v3_v4",
                taxon: {
                  "1": "fungalspores7_v2_v3_v4",
                  "2": "grass7_v2_v3_v4",
                  "3": "trees7_v2_v3_v4",
                  "4": "weeds7_v2_v3_v4"
                }
              },
              {
                n: 8,
                category: "category8_v2_v3_v4",
                count: "count8_v2_v3_v4",
                ccount: "ccount8_v2_v3_v4",
                taxon: {
                  "1": "fungalspores8_v2_v3_v4",
                  "2": "grass8_v2_v3_v4",
                  "3": "trees8_v2_v3_v4",
                  "4": "weeds8_v2_v3_v4"
                }
              },
              {
                n: 9,
                category: "category9_v2_v3_v4",
                count: "count9_v2_v3_v4",
                ccount: "ccount9_v2_v3_v4",
                taxon: {
                  "1": "fungalspores9_v2_v3_v4",
                  "2": "grass9_v2_v3_v4",
                  "3": "trees9_v2_v3_v4",
                  "4": "weeds9_v2_v3_v4"
                }
              },
              {
                n: 10,
                category: "category10_v2_v3_v4",
                count: "count10_v2_v3_v4",
                ccount: "ccount10_v2_v3_v4",
                taxon: {
                  "1": "fungalspores10_v2_v3_v4",
                  "2": "grass10_v2_v3_v4",
                  "3": "trees10_v2_v3_v4",
                  "4": "weeds10_v2_v3_v4"
                }
              },
              {
                n: 11,
                category: "category11_v2_v3_v4",
                count: "count11_v2_v3_v4",
                ccount: "ccount11_v2_v3_v4",
                taxon: {
                  "1": "fungalspores11_v2_v3_v4",
                  "2": "grass11_v2_v3_v4",
                  "3": "trees11_v2_v3_v4",
                  "4": "weeds11_v2_v3_v4"
                }
              },
              {
                n: 12,
                category: "category12_v2_v3_v4",
                count: "count12_v2_v3_v4",
                ccount: "ccount12_v2_v3_v4",
                taxon: {
                  "1": "fungalspores12_v2_v3_v4",
                  "2": "grass12_v2_v3_v4",
                  "3": "trees12_v2_v3_v4",
                  "4": "weeds12_v2_v3_v4"
                }
              },
              {
                n: 13,
                category: "category13_v2_v3_v4",
                count: "count13_v2_v3_v4",
                ccount: "ccount13_v2_v3_v4",
                taxon: {
                  "1": "fungalspores13_v2_v3_v4",
                  "2": "grass13_v2_v3_v4",
                  "3": "trees13_v2_v3_v4",
                  "4": "weeds13_v2_v3_v4"
                }
              },
              {
                n: 14,
                category: "category14_v2_v3_v4",
                count: "count14_v2_v3_v4",
                ccount: "ccount14_v2_v3_v4",
                taxon: {
                  "1": "fungalspores14_v2_v3_v4",
                  "2": "grass14_v2_v3_v4",
                  "3": "trees14_v2_v3_v4",
                  "4": "weeds14_v2_v3_v4"
                }
              },
              {
                n: 15,
                category: "category15_v2_v3_v4",
                count: "count15_v2_v3_v4",
                ccount: "ccount15_v2_v3_v4",
                taxon: {
                  "1": "fungalspores15_v2_v3_v4",
                  "2": "grass15_v2_v3_v4",
                  "3": "trees15_v2_v3_v4",
                  "4": "weeds15_v2_v3_v4"
                }
              },
              {
                n: 16,
                category: "category16_v2_v3_v4",
                count: "count16_v2_v3_v4",
                ccount: "ccount16_v2_v3_v4",
                taxon: {
                  "1": "fungalspores16_v2_v3_v4",
                  "2": "grass16_v2_v3_v4",
                  "3": "trees16_v2_v3_v4",
                  "4": "weeds16_v2_v3_v4"
                }
              },
              {
                n: 17,
                category: "category17_v2_v3_v4",
                count: "count17_v2_v3_v4",
                ccount: "ccount17_v2_v3_v4",
                taxon: {
                  "1": "fungalspores17_v2_v3_v4",
                  "2": "grass17_v2_v3_v4",
                  "3": "trees17_v2_v3_v4",
                  "4": "weeds17_v2_v3_v4"
                }
              },
              {
                n: 18,
                category: "category18_v2_v3_v4",
                count: "count18_v2_v3_v4",
                ccount: "ccount18_v2_v3_v4",
                taxon: {
                  "1": "fungalspores18_v2_v3_v4",
                  "2": "grass18_v2_v3_v4",
                  "3": "trees18_v2_v3_v4",
                  "4": "weeds18_v2_v3_v4"
                }
              },
              {
                n: 19,
                category: "category19_v2_v3_v4",
                count: "count19_v2_v3_v4",
                ccount: "ccount19_v2_v3_v4",
                taxon: {
                  "1": "fungalspores19_v2_v3_v4",
                  "2": "grass19_v2_v3_v4",
                  "3": "trees19_v2_v3_v4",
                  "4": "weeds19_v2_v3_v4"
                }
              },
              {
                n: 20,
                category: "category20_v2_v3_v4",
                count: "count20_v2_v3_v4",
                ccount: "ccount20_v2_v3_v4",
                taxon: {
                  "1": "fungalspores20_v2_v3_v4",
                  "2": "grass20_v2_v3_v4",
                  "3": "trees20_v2_v3_v4",
                  "4": "weeds20_v2_v3_v4"
                }
              }
            ]
          },
          {
            day: 5,
            site: "site1_v2_v3_v4_v5",
            date: "date1_v2_v3_v4_v5",
            week: "weeknumber1_v2_v3_v4_v5",
            collected: "pollenyesno1_v2_v3_v4_v5",
            reason: "nopollendatareason1_v2_v3_v4_v5",
            comments: "comments_v2_v2_v3_v4_v5",
            capturedBy: "capturedby2_v2_v2_v3_v4_v5",
            qcBy: "qcby2_v2_v2_v3_v4_v5",
            slots: [
              {
                n: 1,
                category: "category1_v2_v3_v4_v5",
                count: "count1_v2_v3_v4_v5",
                ccount: "ccount1_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores1_v2_v3_v4_v5",
                  "2": "grass1_v2_v3_v4_v5",
                  "3": "trees1_v2_v3_v4_v5",
                  "4": "weeds1_v2_v3_v4_v5"
                }
              },
              {
                n: 2,
                category: "category2_v2_v3_v4_v5",
                count: "count2_v2_v3_v4_v5",
                ccount: "ccount2_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores2_v2_v3_v4_v5",
                  "2": "grass2_v2_v3_v4_v5",
                  "3": "trees2_v2_v3_v4_v5",
                  "4": "weeds2_v2_v3_v4_v5"
                }
              },
              {
                n: 3,
                category: "category3_v2_v3_v4_v5",
                count: "count3_v2_v3_v4_v5",
                ccount: "ccount3_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores3_v2_v3_v4_v5",
                  "2": "grass3_v2_v3_v4_v5",
                  "3": "trees3_v2_v3_v4_v5",
                  "4": "weeds3_v2_v3_v4_v5"
                }
              },
              {
                n: 4,
                category: "category4_v2_v3_v4_v5",
                count: "count4_v2_v3_v4_v5",
                ccount: "ccount4_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores4_v2_v3_v4_v5",
                  "2": "grass4_v2_v3_v4_v5",
                  "3": "trees4_v2_v3_v4_v5",
                  "4": "weeds4_v2_v3_v4_v5"
                }
              },
              {
                n: 5,
                category: "category5_v2_v3_v4_v5",
                count: "count5_v2_v3_v4_v5",
                ccount: "ccount5_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores5_v2_v3_v4_v5",
                  "2": "grass5_v2_v3_v4_v5",
                  "3": "trees5_v2_v3_v4_v5",
                  "4": "weeds5_v2_v3_v4_v5"
                }
              },
              {
                n: 6,
                category: "category6_v2_v3_v4_v5",
                count: "count6_v2_v3_v4_v5",
                ccount: "ccount6_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores6_v2_v3_v4_v5",
                  "2": "grass6_v2_v3_v4_v5",
                  "3": "trees6_v2_v3_v4_v5",
                  "4": "weeds6_v2_v3_v4_v5"
                }
              },
              {
                n: 7,
                category: "category7_v2_v3_v4_v5",
                count: "count7_v2_v3_v4_v5",
                ccount: "ccount7_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores7_v2_v3_v4_v5",
                  "2": "grass7_v2_v3_v4_v5",
                  "3": "trees7_v2_v3_v4_v5",
                  "4": "weeds7_v2_v3_v4_v5"
                }
              },
              {
                n: 8,
                category: "category8_v2_v3_v4_v5",
                count: "count8_v2_v3_v4_v5",
                ccount: "ccount8_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores8_v2_v3_v4_v5",
                  "2": "grass8_v2_v3_v4_v5",
                  "3": "trees8_v2_v3_v4_v5",
                  "4": "weeds8_v2_v3_v4_v5"
                }
              },
              {
                n: 9,
                category: "category9_v2_v3_v4_v5",
                count: "count9_v2_v3_v4_v5",
                ccount: "ccount9_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores9_v2_v3_v4_v5",
                  "2": "grass9_v2_v3_v4_v5",
                  "3": "trees9_v2_v3_v4_v5",
                  "4": "weeds9_v2_v3_v4_v5"
                }
              },
              {
                n: 10,
                category: "category10_v2_v3_v4_v5",
                count: "count10_v2_v3_v4_v5",
                ccount: "ccount10_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores10_v2_v3_v4_v5",
                  "2": "grass10_v2_v3_v4_v5",
                  "3": "trees10_v2_v3_v4_v5",
                  "4": "weeds10_v2_v3_v4_v5"
                }
              },
              {
                n: 11,
                category: "category11_v2_v3_v4_v5",
                count: "count11_v2_v3_v4_v5",
                ccount: "ccount11_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores11_v2_v3_v4_v5",
                  "2": "grass11_v2_v3_v4_v5",
                  "3": "trees11_v2_v3_v4_v5",
                  "4": "weeds11_v2_v3_v4_v5"
                }
              },
              {
                n: 12,
                category: "category12_v2_v3_v4_v5",
                count: "count12_v2_v3_v4_v5",
                ccount: "ccount12_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores12_v2_v3_v4_v5",
                  "2": "grass12_v2_v3_v4_v5",
                  "3": "trees12_v2_v3_v4_v5",
                  "4": "weeds12_v2_v3_v4_v5"
                }
              },
              {
                n: 13,
                category: "category13_v2_v3_v4_v5",
                count: "count13_v2_v3_v4_v5",
                ccount: "ccount13_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores13_v2_v3_v4_v5",
                  "2": "grass13_v2_v3_v4_v5",
                  "3": "trees13_v2_v3_v4_v5",
                  "4": "weeds13_v2_v3_v4_v5"
                }
              },
              {
                n: 14,
                category: "category14_v2_v3_v4_v5",
                count: "count14_v2_v3_v4_v5",
                ccount: "ccount14_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores14_v2_v3_v4_v5",
                  "2": "grass14_v2_v3_v4_v5",
                  "3": "trees14_v2_v3_v4_v5",
                  "4": "weeds14_v2_v3_v4_v5"
                }
              },
              {
                n: 15,
                category: "category15_v2_v3_v4_v5",
                count: "count15_v2_v3_v4_v5",
                ccount: "ccount15_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores15_v2_v3_v4_v5",
                  "2": "grass15_v2_v3_v4_v5",
                  "3": "trees15_v2_v3_v4_v5",
                  "4": "weeds15_v2_v3_v4_v5"
                }
              },
              {
                n: 16,
                category: "category16_v2_v3_v4_v5",
                count: "count16_v2_v3_v4_v5",
                ccount: "ccount16_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores16_v2_v3_v4_v5",
                  "2": "grass16_v2_v3_v4_v5",
                  "3": "trees16_v2_v3_v4_v5",
                  "4": "weeds16_v2_v3_v4_v5"
                }
              },
              {
                n: 17,
                category: "category17_v2_v3_v4_v5",
                count: "count17_v2_v3_v4_v5",
                ccount: "ccount17_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores17_v2_v3_v4_v5",
                  "2": "grass17_v2_v3_v4_v5",
                  "3": "trees17_v2_v3_v4_v5",
                  "4": "weeds17_v2_v3_v4_v5"
                }
              },
              {
                n: 18,
                category: "category18_v2_v3_v4_v5",
                count: "count18_v2_v3_v4_v5",
                ccount: "ccount18_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores18_v2_v3_v4_v5",
                  "2": "grass18_v2_v3_v4_v5",
                  "3": "trees18_v2_v3_v4_v5",
                  "4": "weeds18_v2_v3_v4_v5"
                }
              },
              {
                n: 19,
                category: "category19_v2_v3_v4_v5",
                count: "count19_v2_v3_v4_v5",
                ccount: "ccount19_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores19_v2_v3_v4_v5",
                  "2": "grass19_v2_v3_v4_v5",
                  "3": "trees19_v2_v3_v4_v5",
                  "4": "weeds19_v2_v3_v4_v5"
                }
              },
              {
                n: 20,
                category: "category20_v2_v3_v4_v5",
                count: "count20_v2_v3_v4_v5",
                ccount: "ccount20_v2_v3_v4_v5",
                taxon: {
                  "1": "fungalspores20_v2_v3_v4_v5",
                  "2": "grass20_v2_v3_v4_v5",
                  "3": "trees20_v2_v3_v4_v5",
                  "4": "weeds20_v2_v3_v4_v5"
                }
              }
            ]
          },
          {
            day: 6,
            site: "site1_v2_v3_v4_v5_v6",
            date: "date1_v2_v3_v4_v5_v6",
            week: "weeknumber1_v2_v3_v4_v5_v6",
            collected: "pollenyesno1_v2_v3_v4_v5_v6",
            reason: "nopollendatareason1_v2_v3_v4_v5_v6",
            comments: "comments_v2_v2_v3_v4_v5_v6",
            capturedBy: "capturedby2_v2_v2_v3_v4_v5_v6",
            qcBy: "qcby2_v2_v2_v3_v4_v5_v6",
            slots: [
              {
                n: 1,
                category: "category1_v2_v3_v4_v5_v6",
                count: "count1_v2_v3_v4_v5_v6",
                ccount: "ccount1_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores1_v2_v3_v4_v5_v6",
                  "2": "grass1_v2_v3_v4_v5_v6",
                  "3": "trees1_v2_v3_v4_v5_v6",
                  "4": "weeds1_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 2,
                category: "category2_v2_v3_v4_v5_v6",
                count: "count2_v2_v3_v4_v5_v6",
                ccount: "ccount2_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores2_v2_v3_v4_v5_v6",
                  "2": "grass2_v2_v3_v4_v5_v6",
                  "3": "trees2_v2_v3_v4_v5_v6",
                  "4": "weeds2_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 3,
                category: "category3_v2_v3_v4_v5_v6",
                count: "count3_v2_v3_v4_v5_v6",
                ccount: "ccount3_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores3_v2_v3_v4_v5_v6",
                  "2": "grass3_v2_v3_v4_v5_v6",
                  "3": "trees3_v2_v3_v4_v5_v6",
                  "4": "weeds3_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 4,
                category: "category4_v2_v3_v4_v5_v6",
                count: "count4_v2_v3_v4_v5_v6",
                ccount: "ccount4_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores4_v2_v3_v4_v5_v6",
                  "2": "grass4_v2_v3_v4_v5_v6",
                  "3": "trees4_v2_v3_v4_v5_v6",
                  "4": "weeds4_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 5,
                category: "category5_v2_v3_v4_v5_v6",
                count: "count5_v2_v3_v4_v5_v6",
                ccount: "ccount5_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores5_v2_v3_v4_v5_v6",
                  "2": "grass5_v2_v3_v4_v5_v6",
                  "3": "trees5_v2_v3_v4_v5_v6",
                  "4": "weeds5_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 6,
                category: "category6_v2_v3_v4_v5_v6",
                count: "count6_v2_v3_v4_v5_v6",
                ccount: "ccount6_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores6_v2_v3_v4_v5_v6",
                  "2": "grass6_v2_v3_v4_v5_v6",
                  "3": "trees6_v2_v3_v4_v5_v6",
                  "4": "weeds6_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 7,
                category: "category7_v2_v3_v4_v5_v6",
                count: "count7_v2_v3_v4_v5_v6",
                ccount: "ccount7_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores7_v2_v3_v4_v5_v6",
                  "2": "grass7_v2_v3_v4_v5_v6",
                  "3": "trees7_v2_v3_v4_v5_v6",
                  "4": "weeds7_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 8,
                category: "category8_v2_v3_v4_v5_v6",
                count: "count8_v2_v3_v4_v5_v6",
                ccount: "ccount8_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores8_v2_v3_v4_v5_v6",
                  "2": "grass8_v2_v3_v4_v5_v6",
                  "3": "trees8_v2_v3_v4_v5_v6",
                  "4": "weeds8_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 9,
                category: "category9_v2_v3_v4_v5_v6",
                count: "count9_v2_v3_v4_v5_v6",
                ccount: "ccount9_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores9_v2_v3_v4_v5_v6",
                  "2": "grass9_v2_v3_v4_v5_v6",
                  "3": "trees9_v2_v3_v4_v5_v6",
                  "4": "weeds9_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 10,
                category: "category10_v2_v3_v4_v5_v6",
                count: "count10_v2_v3_v4_v5_v6",
                ccount: "ccount10_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores10_v2_v3_v4_v5_v6",
                  "2": "grass10_v2_v3_v4_v5_v6",
                  "3": "trees10_v2_v3_v4_v5_v6",
                  "4": "weeds10_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 11,
                category: "category11_v2_v3_v4_v5_v6",
                count: "count11_v2_v3_v4_v5_v6",
                ccount: "ccount11_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores11_v2_v3_v4_v5_v6",
                  "2": "grass11_v2_v3_v4_v5_v6",
                  "3": "trees11_v2_v3_v4_v5_v6",
                  "4": "weeds11_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 12,
                category: "category12_v2_v3_v4_v5_v6",
                count: "count12_v2_v3_v4_v5_v6",
                ccount: "ccount12_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores12_v2_v3_v4_v5_v6",
                  "2": "grass12_v2_v3_v4_v5_v6",
                  "3": "trees12_v2_v3_v4_v5_v6",
                  "4": "weeds12_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 13,
                category: "category13_v2_v3_v4_v5_v6",
                count: "count13_v2_v3_v4_v5_v6",
                ccount: "ccount13_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores13_v2_v3_v4_v5_v6",
                  "2": "grass13_v2_v3_v4_v5_v6",
                  "3": "trees13_v2_v3_v4_v5_v6",
                  "4": "weeds13_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 14,
                category: "category14_v2_v3_v4_v5_v6",
                count: "count14_v2_v3_v4_v5_v6",
                ccount: "ccount14_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores14_v2_v3_v4_v5_v6",
                  "2": "grass14_v2_v3_v4_v5_v6",
                  "3": "trees14_v2_v3_v4_v5_v6",
                  "4": "weeds14_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 15,
                category: "category15_v2_v3_v4_v5_v6",
                count: "count15_v2_v3_v4_v5_v6",
                ccount: "ccount15_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores15_v2_v3_v4_v5_v6",
                  "2": "grass15_v2_v3_v4_v5_v6",
                  "3": "trees15_v2_v3_v4_v5_v6",
                  "4": "weeds15_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 16,
                category: "category16_v2_v3_v4_v5_v6",
                count: "count16_v2_v3_v4_v5_v6",
                ccount: "ccount16_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores16_v2_v3_v4_v5_v6",
                  "2": "grass16_v2_v3_v4_v5_v6",
                  "3": "trees16_v2_v3_v4_v5_v6",
                  "4": "weeds16_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 17,
                category: "category17_v2_v3_v4_v5_v6",
                count: "count17_v2_v3_v4_v5_v6",
                ccount: "ccount17_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores17_v2_v3_v4_v5_v6",
                  "2": "grass17_v2_v3_v4_v5_v6",
                  "3": "trees17_v2_v3_v4_v5_v6",
                  "4": "weeds17_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 18,
                category: "category18_v2_v3_v4_v5_v6",
                count: "count18_v2_v3_v4_v5_v6",
                ccount: "ccount18_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores18_v2_v3_v4_v5_v6",
                  "2": "grass18_v2_v3_v4_v5_v6",
                  "3": "trees18_v2_v3_v4_v5_v6",
                  "4": "weeds18_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 19,
                category: "category19_v2_v3_v4_v5_v6",
                count: "count19_v2_v3_v4_v5_v6",
                ccount: "ccount19_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores19_v2_v3_v4_v5_v6",
                  "2": "grass19_v2_v3_v4_v5_v6",
                  "3": "trees19_v2_v3_v4_v5_v6",
                  "4": "weeds19_v2_v3_v4_v5_v6"
                }
              },
              {
                n: 20,
                category: "category20_v2_v3_v4_v5_v6",
                count: "count20_v2_v3_v4_v5_v6",
                ccount: "ccount20_v2_v3_v4_v5_v6",
                taxon: {
                  "1": "fungalspores20_v2_v3_v4_v5_v6",
                  "2": "grass20_v2_v3_v4_v5_v6",
                  "3": "trees20_v2_v3_v4_v5_v6",
                  "4": "weeds20_v2_v3_v4_v5_v6"
                }
              }
            ]
          },
          {
            day: 7,
            site: "site1_v2_v3_v4_v5_v6_7",
            date: "date1_v2_v3_v4_v5_v6_7",
            week: "weeknumber1_v2_v3_v4_v5_v6_7",
            collected: "pollenyesno1_v2_v3_v4_v5_v6_7",
            reason: "nopollendatareason1_v2_v3_v4_v5_v6_7",
            comments: "comments_v2_v2_v3_v4_v5_v6_7",
            capturedBy: "capturedby2_v2_v2_v3_v4_v5_v6_7",
            qcBy: "qcby2_v2_v2_v3_v4_v5_v6_7",
            slots: [
              {
                n: 1,
                category: "category1_v2_v3_v4_v5_v6_7",
                count: "count1_v2_v3_v4_v5_v6_7",
                ccount: "ccount1_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores1_v2_v3_v4_v5_v6_7",
                  "2": "grass1_v2_v3_v4_v5_v6_7",
                  "3": "trees1_v2_v3_v4_v5_v6_7",
                  "4": "weeds1_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 2,
                category: "category2_v2_v3_v4_v5_v6_7",
                count: "count2_v2_v3_v4_v5_v6_7",
                ccount: "ccount2_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores2_v2_v3_v4_v5_v6_7",
                  "2": "grass2_v2_v3_v4_v5_v6_7",
                  "3": "trees2_v2_v3_v4_v5_v6_7",
                  "4": "weeds2_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 3,
                category: "category3_v2_v3_v4_v5_v6_7",
                count: "count3_v2_v3_v4_v5_v6_7",
                ccount: "ccount3_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores3_v2_v3_v4_v5_v6_7",
                  "2": "grass3_v2_v3_v4_v5_v6_7",
                  "3": "trees3_v2_v3_v4_v5_v6_7",
                  "4": "weeds3_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 4,
                category: "category4_v2_v3_v4_v5_v6_7",
                count: "count4_v2_v3_v4_v5_v6_7",
                ccount: "ccount4_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores4_v2_v3_v4_v5_v6_7",
                  "2": "grass4_v2_v3_v4_v5_v6_7",
                  "3": "trees4_v2_v3_v4_v5_v6_7",
                  "4": "weeds4_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 5,
                category: "category5_v2_v3_v4_v5_v6_7",
                count: "count5_v2_v3_v4_v5_v6_7",
                ccount: "ccount5_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores5_v2_v3_v4_v5_v6_7",
                  "2": "grass5_v2_v3_v4_v5_v6_7",
                  "3": "trees5_v2_v3_v4_v5_v6_7",
                  "4": "weeds5_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 6,
                category: "category6_v2_v3_v4_v5_v6_7",
                count: "count6_v2_v3_v4_v5_v6_7",
                ccount: "ccount6_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores6_v2_v3_v4_v5_v6_7",
                  "2": "grass6_v2_v3_v4_v5_v6_7",
                  "3": "trees6_v2_v3_v4_v5_v6_7",
                  "4": "weeds6_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 7,
                category: "category7_v2_v3_v4_v5_v6_7",
                count: "count7_v2_v3_v4_v5_v6_7",
                ccount: "ccount7_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores7_v2_v3_v4_v5_v6_7",
                  "2": "grass7_v2_v3_v4_v5_v6_7",
                  "3": "trees7_v2_v3_v4_v5_v6_7",
                  "4": "weeds7_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 8,
                category: "category8_v2_v3_v4_v5_v6_7",
                count: "count8_v2_v3_v4_v5_v6_7",
                ccount: "ccount8_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores8_v2_v3_v4_v5_v6_7",
                  "2": "grass8_v2_v3_v4_v5_v6_7",
                  "3": "trees8_v2_v3_v4_v5_v6_7",
                  "4": "weeds8_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 9,
                category: "category9_v2_v3_v4_v5_v6_7",
                count: "count9_v2_v3_v4_v5_v6_7",
                ccount: "ccount9_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores9_v2_v3_v4_v5_v6_7",
                  "2": "grass9_v2_v3_v4_v5_v6_7",
                  "3": "trees9_v2_v3_v4_v5_v6_7",
                  "4": "weeds9_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 10,
                category: "category10_v2_v3_v4_v5_v6_7",
                count: "count10_v2_v3_v4_v5_v6_7",
                ccount: "ccount10_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores10_v2_v3_v4_v5_v6_7",
                  "2": "grass10_v2_v3_v4_v5_v6_7",
                  "3": "trees10_v2_v3_v4_v5_v6_7",
                  "4": "weeds10_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 11,
                category: "category11_v2_v3_v4_v5_v6_7",
                count: "count11_v2_v3_v4_v5_v6_7",
                ccount: "ccount11_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores11_v2_v3_v4_v5_v6_7",
                  "2": "grass11_v2_v3_v4_v5_v6_7",
                  "3": "trees11_v2_v3_v4_v5_v6_7",
                  "4": "weeds11_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 12,
                category: "category12_v2_v3_v4_v5_v6_7",
                count: "count12_v2_v3_v4_v5_v6_7",
                ccount: "ccount12_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores12_v2_v3_v4_v5_v6_7",
                  "2": "grass12_v2_v3_v4_v5_v6_7",
                  "3": "trees12_v2_v3_v4_v5_v6_7",
                  "4": "weeds12_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 13,
                category: "category13_v2_v3_v4_v5_v6_7",
                count: "count13_v2_v3_v4_v5_v6_7",
                ccount: "ccount13_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores13_v2_v3_v4_v5_v6_7",
                  "2": "grass13_v2_v3_v4_v5_v6_7",
                  "3": "trees13_v2_v3_v4_v5_v6_7",
                  "4": "weeds13_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 14,
                category: "category14_v2_v3_v4_v5_v6_7",
                count: "count14_v2_v3_v4_v5_v6_7",
                ccount: "ccount14_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores14_v2_v3_v4_v5_v6_7",
                  "2": "grass14_v2_v3_v4_v5_v6_7",
                  "3": "trees14_v2_v3_v4_v5_v6_7",
                  "4": "weeds14_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 15,
                category: "category15_v2_v3_v4_v5_v6_7",
                count: "count15_v2_v3_v4_v5_v6_7",
                ccount: "ccount15_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores15_v2_v3_v4_v5_v6_7",
                  "2": "grass15_v2_v3_v4_v5_v6_7",
                  "3": "trees15_v2_v3_v4_v5_v6_7",
                  "4": "weeds15_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 16,
                category: "category16_v2_v3_v4_v5_v6_7",
                count: "count16_v2_v3_v4_v5_v6_7",
                ccount: "ccount16_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores16_v2_v3_v4_v5_v6_7",
                  "2": "grass16_v2_v3_v4_v5_v6_7",
                  "3": "trees16_v2_v3_v4_v5_v6_7",
                  "4": "weeds16_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 17,
                category: "category17_v2_v3_v4_v5_v6_7",
                count: "count17_v2_v3_v4_v5_v6_7",
                ccount: "ccount17_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores17_v2_v3_v4_v5_v6_7",
                  "2": "grass17_v2_v3_v4_v5_v6_7",
                  "3": "trees17_v2_v3_v4_v5_v6_7",
                  "4": "weeds17_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 18,
                category: "category18_v2_v3_v4_v5_v6_7",
                count: "count18_v2_v3_v4_v5_v6_7",
                ccount: "ccount18_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores18_v2_v3_v4_v5_v6_7",
                  "2": "grass18_v2_v3_v4_v5_v6_7",
                  "3": "trees18_v2_v3_v4_v5_v6_7",
                  "4": "weeds18_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 19,
                category: "category19_v2_v3_v4_v5_v6_7",
                count: "count19_v2_v3_v4_v5_v6_7",
                ccount: "ccount19_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores19_v2_v3_v4_v5_v6_7",
                  "2": "grass19_v2_v3_v4_v5_v6_7",
                  "3": "trees19_v2_v3_v4_v5_v6_7",
                  "4": "weeds19_v2_v3_v4_v5_v6_7"
                }
              },
              {
                n: 20,
                category: "category20_v2_v3_v4_v5_v6_7",
                count: "count20_v2_v3_v4_v5_v6_7",
                ccount: "ccount20_v2_v3_v4_v5_v6_7",
                taxon: {
                  "1": "fungalspores20_v2_v3_v4_v5_v6_7",
                  "2": "grass20_v2_v3_v4_v5_v6_7",
                  "3": "trees20_v2_v3_v4_v5_v6_7",
                  "4": "weeds20_v2_v3_v4_v5_v6_7"
                }
              }
            ]
          }
        ]
      };
    }
  });

  // netlify/functions/lib/legacy-adapter.js
  var require_legacy_adapter = __commonJS({
    "netlify/functions/lib/legacy-adapter.js"(exports, module) {
      var SCHEMA = require_legacy_schema();
      var { conversionFactor, toConcentration, toRawCount, methodLabel } = require_conversion();
      var CATEGORY = {
        1: "Tree pollen",
        2: "Grass pollen",
        3: "Weed and herb pollen",
        4: "Fungal spore",
        5: "Other biological particle",
        9: "Unidentified"
      };
      var CAT_KEY = { 1: "fungal", 2: "grass", 3: "tree", 4: "weed" };
      var blank = (v) => v === void 0 || v === null || String(v).trim() === "";
      function normaliseDate(raw) {
        if (blank(raw)) return null;
        const s = String(raw).trim().slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        const m = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
        if (m) return `${m[3]}-${m[2]}-${m[1]}`;
        const d = new Date(s);
        return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
      }
      function transformLegacy(records, opts = {}) {
        const factor = conversionFactor(opts.conversionFactor);
        const dataset = opts.dataset || "primary";
        const datasetLabel = opts.datasetLabel || dataset;
        const diagnostics = {
          dataset,
          datasetLabel,
          schema: "legacy",
          recordsSeen: 0,
          dayFormsRead: 0,
          slotsRead: 0,
          daysNotCollected: 0,
          rowsMissingDate: 0,
          rowsMissingTaxon: 0,
          rowsMissingCount: 0,
          unmappedTaxonCodes: [],
          duplicateTaxonSameDay: [],
          duplicateSiteDayAcrossRecords: [],
          derivedFromRawCount: 0,
          backDerivedFromStoredCount: 0,
          storedVsDerivedRows: 0,
          storedVsDerivedMeanAbsDiff: null,
          conversionFactorUsed: factor
        };
        let diffSum = 0;
        const out = /* @__PURE__ */ new Map();
        const seenIn = /* @__PURE__ */ new Map();
        const taxaSeen = /* @__PURE__ */ new Map();
        const unmapped = /* @__PURE__ */ new Set();
        for (const rec of records) {
          if (rec.redcap_repeat_instrument) continue;
          diagnostics.recordsSeen++;
          for (const day of SCHEMA.days) {
            const date = normaliseDate(rec[day.date]);
            const siteCode = rec[day.site];
            if (blank(siteCode) && !date) continue;
            diagnostics.dayFormsRead++;
            if (!date) {
              diagnostics.rowsMissingDate++;
              continue;
            }
            const site = SCHEMA.siteChoices[String(siteCode)] || `Site ${siteCode || "?"}`;
            const key = `${site}|${date}`;
            const collectedRaw = rec[day.collected];
            const notCollected = String(collectedRaw) === "0";
            if (notCollected) diagnostics.daysNotCollected++;
            if (!out.has(key)) {
              out.set(key, {
                site,
                date,
                dataset,
                datasetLabel,
                status: notCollected ? 3 : 1,
                // The legacy instrument does not record sampling hours. Anything less than a
                // full day is invisible here, which is one reason concentrations from this
                // schema are provisional.
                validHours: notCollected ? 0 : 24,
                reason: null,
                reasonText: blank(rec[day.reason]) ? null : String(rec[day.reason]).trim(),
                methodVersion: methodLabel("prospective", factor),
                conversionFactor: factor,
                qcStatus: null,
                releaseStatus: 1,
                // legacy data is provisional by construction
                sourceRecordId: rec.record_id,
                counts: {},
                raw: {}
              });
              seenIn.set(key, rec.record_id);
            } else if (seenIn.get(key) !== rec.record_id) {
              diagnostics.duplicateSiteDayAcrossRecords.push(
                { site, date, records: [seenIn.get(key), rec.record_id] }
              );
            }
            const obs = out.get(key);
            if (notCollected) continue;
            const seenThisDay = /* @__PURE__ */ new Set();
            for (const slot of day.slots) {
              const catCode = rec[slot.category];
              if (blank(catCode)) continue;
              diagnostics.slotsRead++;
              const taxonField = slot.taxon[String(catCode)];
              const taxonCode = taxonField ? rec[taxonField] : void 0;
              if (blank(taxonCode)) {
                diagnostics.rowsMissingTaxon++;
                continue;
              }
              const legacyKey = `${CAT_KEY[Number(catCode)]}:${String(taxonCode).trim()}`;
              const v2 = SCHEMA.legacyTaxonToV2[legacyKey];
              if (!v2) {
                unmapped.add(legacyKey);
                continue;
              }
              const stored = rec[slot.ccount];
              const raw = rec[slot.count];
              let rawCount, conc;
              if (!blank(raw)) {
                rawCount = Number(raw);
                conc = toConcentration(rawCount, factor);
                diagnostics.derivedFromRawCount++;
                if (!blank(stored) && Number.isFinite(Number(stored)) && Number.isFinite(conc)) {
                  diagnostics.storedVsDerivedRows++;
                  diffSum += Math.abs(Number(stored) - conc);
                }
              } else if (!blank(stored)) {
                conc = Number(stored);
                rawCount = toRawCount(conc, factor);
                diagnostics.backDerivedFromStoredCount++;
              } else {
                diagnostics.rowsMissingCount++;
                continue;
              }
              if (!Number.isFinite(conc)) {
                diagnostics.rowsMissingCount++;
                continue;
              }
              if (seenThisDay.has(v2)) {
                diagnostics.duplicateTaxonSameDay.push(
                  { site, date, taxon: SCHEMA.legacyTaxonLabels[legacyKey] || legacyKey }
                );
              }
              seenThisDay.add(v2);
              obs.counts[v2] = (obs.counts[v2] || 0) + conc;
              obs.raw[v2] = (obs.raw[v2] || 0) + rawCount;
              if (!taxaSeen.has(v2)) {
                taxaSeen.set(v2, {
                  code: v2,
                  sci: SCHEMA.legacyTaxonLabels[legacyKey] ? String(SCHEMA.legacyTaxonLabels[legacyKey]).split(";")[0].trim() : String(v2),
                  common: SCHEMA.legacyTaxonLabels[legacyKey] && SCHEMA.legacyTaxonLabels[legacyKey].includes(";") ? SCHEMA.legacyTaxonLabels[legacyKey].split(";")[1].trim() : "",
                  category: Math.floor(v2 / 1e3)
                });
              }
            }
          }
        }
        diagnostics.storedVsDerivedMeanAbsDiff = diagnostics.storedVsDerivedRows ? Math.round(1e3 * diffSum / diagnostics.storedVsDerivedRows) / 1e3 : null;
        diagnostics.unmappedTaxonCodes = [...unmapped].sort();
        diagnostics.duplicateTaxonSameDay = diagnostics.duplicateTaxonSameDay.slice(0, 50);
        diagnostics.duplicateSiteDayAcrossRecords = diagnostics.duplicateSiteDayAcrossRecords.slice(0, 50);
        const observations = [...out.values()].sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
        diagnostics.siteDaysProduced = observations.length;
        diagnostics.observationRowsProduced = observations.reduce((n, o) => n + Object.keys(o.counts).length, 0);
        return {
          payload: {
            source: "redcap",
            dataset,
            datasetLabel,
            schema: "legacy",
            generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
            minReleaseStatus: 1,
            provisional: true,
            conversionFactor: factor,
            provisionalReason: `Converted counts are derived as raw count x ${factor} and assume a full 24-hour sample, because the prospective instrument records neither measured flow rate nor valid sampling hours.`,
            sites: [...new Set(observations.map((o) => o.site))].sort(),
            categories: CATEGORY,
            taxa: [...taxaSeen.values()].sort((a, b) => a.code - b.code),
            observations
          },
          diagnostics
        };
      }
      function looksLegacy(records) {
        if (!records.length) return false;
        const keys = /* @__PURE__ */ new Set();
        for (const r of records.slice(0, 25)) for (const k in r) keys.add(k);
        const hasV2 = keys.has("tc_taxon") || keys.has("day_status") || records.some((r) => r.redcap_repeat_instrument === "taxon_count");
        if (hasV2) return false;
        return keys.has("category1") || keys.has("count1") || keys.has("pollenyesno1");
      }
      module.exports = { transformLegacy, looksLegacy, SCHEMA };
    }
  });

  // netlify/functions/lib/taxon-reference.json
  var require_taxon_reference = __commonJS({
    "netlify/functions/lib/taxon-reference.json"(exports, module) {
      module.exports = { version: "2.0", generatedAt: "2026-09-11T11:55:57.604Z", taxa: [{ code: 1001, sci: "Acacia-type", common: "Acacia", category: 1 }, { code: 1002, sci: "Acer", common: "Maple", category: 1 }, { code: 1003, sci: "Anacardiaceae", common: "Sumac", category: 1 }, { code: 1004, sci: "Araucariaceae", common: "Monkey puzzle", category: 1 }, { code: 1005, sci: "Arecaceae", common: "Palm", category: 1 }, { code: 1006, sci: "Betula", common: "Birch", category: 1 }, { code: 1007, sci: "Buddleja", common: "False olive", category: 1 }, { code: 1008, sci: "Carpinus betulus", common: "European hornbeam", category: 1 }, { code: 1009, sci: "Carpinus orientalis-ostrya type", common: "Oriental hornbeam", category: 1 }, { code: 1010, sci: "Carya", common: "Pecan", category: 1 }, { code: 1011, sci: "Casuarina", common: "Australian pine", category: 1 }, { code: 1012, sci: "Cedrus", common: "Cedar", category: 1 }, { code: 1013, sci: "Celtis", common: "Hackberry", category: 1 }, { code: 1014, sci: "Citrus", common: "Lemon", category: 1 }, { code: 1015, sci: "Combretaceae", common: "Bushwillow", category: 1 }, { code: 1016, sci: "Cupressaceae", common: "Cypress", category: 1 }, { code: 1017, sci: "Delonix", common: "Flamboyant tree", category: 1 }, { code: 1018, sci: "Dodonaea", common: "Sand olive", category: 1 }, { code: 1019, sci: "Ebenaceae", common: "Ebony/Persimmon", category: 1 }, { code: 1020, sci: "Erythrina", common: "Coral tree", category: 1 }, { code: 1021, sci: "Euclea", common: "Guarri", category: 1 }, { code: 1022, sci: "Fabaceae", common: "Pea family", category: 1 }, { code: 1023, sci: "Fagus", common: "Beech", category: 1 }, { code: 1024, sci: "Fraxinus", common: "Ash", category: 1 }, { code: 1025, sci: "Hippocastanaceae", common: "Horse chestnut", category: 1 }, { code: 1026, sci: "Ilex", common: "Cape holly", category: 1 }, { code: 1027, sci: "Jacaranda", common: "Jacaranda", category: 1 }, { code: 1028, sci: "Juglandaceae", common: "Walnut", category: 1 }, { code: 1029, sci: "Larix", common: "Larch", category: 1 }, { code: 1030, sci: "Ligustrum", common: "Privet", category: 1 }, { code: 1031, sci: "Liquidambar", common: "Sweetgum", category: 1 }, { code: 1032, sci: "Melia", common: "Syringa", category: 1 }, { code: 1033, sci: "Mimusops", common: "Red milkwood", category: 1 }, { code: 1034, sci: "Moraceae", common: "Mulberry", category: 1 }, { code: 1035, sci: "Morella/Myricaceae", common: "Waxberry", category: 1 }, { code: 1036, sci: "Myrtaceae", common: "Myrtle family (incl. Eucalyptus)", category: 1 }, { code: 1037, sci: "Nuxia sp", common: "Forest elder", category: 1 }, { code: 1038, sci: "Oleaceae", common: "Olive", category: 1 }, { code: 1039, sci: "Picea", common: "Spruce", category: 1 }, { code: 1040, sci: "Pinus", common: "Pine", category: 1 }, { code: 1041, sci: "Platanus", common: "Plane", category: 1 }, { code: 1042, sci: "Podocarpus", common: "Yellowwood", category: 1 }, { code: 1043, sci: "Populus", common: "Poplar", category: 1 }, { code: 1044, sci: "Prosopis", common: "Mesquite", category: 1 }, { code: 1045, sci: "Quercus", common: "Oak", category: 1 }, { code: 1046, sci: "Rhamnaceae", common: "Buckthorns", category: 1 }, { code: 1047, sci: "Rhus/Searsia", common: "Karee", category: 1 }, { code: 1048, sci: "Salix", common: "Willow", category: 1 }, { code: 1049, sci: "Sapotaceae", common: "Star apple", category: 1 }, { code: 1050, sci: "Schinus", common: "Pepper tree", category: 1 }, { code: 1051, sci: "Sclerocarya", common: "Marula", category: 1 }, { code: 1052, sci: "Tiliaceae", common: "Lindens", category: 1 }, { code: 1053, sci: "Ulmaceae", common: "Elm", category: 1 }, { code: 2001, sci: "Poaceae", common: "Grass", category: 2 }, { code: 2002, sci: "Zea mays", common: "Maize", category: 2 }, { code: 3001, sci: "Aizoaceae", common: "Ice plants", category: 3 }, { code: 3002, sci: "Amaranthus", common: "Pigweed", category: 3 }, { code: 3003, sci: "Amaryllidaceae", common: "Amaryllis family", category: 3 }, { code: 3004, sci: "Ambrosia", common: "Ragweed", category: 3 }, { code: 3005, sci: "Anthospermum", common: "Katstert", category: 3 }, { code: 3006, sci: "Apiaceae", common: "Carrot/celery", category: 3 }, { code: 3007, sci: "Artemisia", common: "Mugwort", category: 3 }, { code: 3008, sci: "Asphodelaceae", common: "Aloe", category: 3 }, { code: 3009, sci: "Asteraceae", common: "Daisy", category: 3 }, { code: 3010, sci: "Boraginaceae", common: "Borage/forget-me-not", category: 3 }, { code: 3011, sci: "Brassicaceae", common: "Mustards/cabbage", category: 3 }, { code: 3012, sci: "Bruniaceae", common: "Coffee bush", category: 3 }, { code: 3013, sci: "Cannabis", common: "Hemp", category: 3 }, { code: 3014, sci: "Caryophyllaceae", common: "Carnation family", category: 3 }, { code: 3015, sci: "Chenopodiaceae", common: "Goosefoot", category: 3 }, { code: 3016, sci: "Crassulaceae", common: "Pigmyweeds/stonecrops", category: 3 }, { code: 3017, sci: "Cyperaceae", common: "Sedge", category: 3 }, { code: 3018, sci: "Ericaceae", common: "Erica", category: 3 }, { code: 3019, sci: "Erodium", common: "Storksbill", category: 3 }, { code: 3020, sci: "Euphorbiaceae", common: "Spurges", category: 3 }, { code: 3021, sci: "Gentianaceae", common: "Gentians", category: 3 }, { code: 3022, sci: "Geraniaceae", common: "Pelargonium", category: 3 }, { code: 3023, sci: "Helianthus", common: "Sunflower", category: 3 }, { code: 3024, sci: "Iridaceae", common: "Iris", category: 3 }, { code: 3025, sci: "Juncus", common: "Rush", category: 3 }, { code: 3026, sci: "Lamiaceae", common: "Mint", category: 3 }, { code: 3027, sci: "Liliaceae", common: "Lily family", category: 3 }, { code: 3028, sci: "Loranthaceae", common: "Mistletoe", category: 3 }, { code: 3029, sci: "Malvaceae", common: "Mallows", category: 3 }, { code: 3030, sci: "Onagraceae", common: "Evening primrose family", category: 3 }, { code: 3031, sci: "Oxalidaceae", common: "Sorrel", category: 3 }, { code: 3032, sci: "Parietaria", common: "Pellitory-of-the-wall", category: 3 }, { code: 3033, sci: "Persicaria", common: "Knotweed", category: 3 }, { code: 3034, sci: "Plantaginaceae", common: "Plantain", category: 3 }, { code: 3035, sci: "Polygonaceae", common: "Buckwheats", category: 3 }, { code: 3036, sci: "Proteaceae", common: "Protea", category: 3 }, { code: 3037, sci: "Ranunculaceae", common: "Buttercups", category: 3 }, { code: 3038, sci: "Restionaceae", common: "Reed", category: 3 }, { code: 3039, sci: "Rosaceae", common: "Rose", category: 3 }, { code: 3040, sci: "Rumex", common: "Sorrel", category: 3 }, { code: 3041, sci: "Rutaceae", common: "Citrus/buchu", category: 3 }, { code: 3042, sci: "Saxifraga", common: "Rockfoils", category: 3 }, { code: 3043, sci: "Scrophulariaceae", common: "Figworts", category: 3 }, { code: 3044, sci: "Solanaceae", common: "Nightshade", category: 3 }, { code: 3045, sci: "Stoebe-type", common: "Slangbos", category: 3 }, { code: 3046, sci: "Taraxacum", common: "Dandelion", category: 3 }, { code: 3047, sci: "Thymelaceae", common: "Mezereum", category: 3 }, { code: 3048, sci: "Typhaceae", common: "Bullrush", category: 3 }, { code: 3049, sci: "Urticaceae", common: "Nettle", category: 3 }, { code: 3050, sci: "Zygophyllaceae", common: "Caltrops", category: 3 }, { code: 4001, sci: "Alternaria", common: "", category: 4 }, { code: 4002, sci: "Arthrinium", common: "", category: 4 }, { code: 4003, sci: "Ascospores", common: "", category: 4 }, { code: 4004, sci: "Aspergillus/Penicillium", common: "", category: 4 }, { code: 4005, sci: "Basidiospores", common: "", category: 4 }, { code: 4006, sci: "Beltrania", common: "", category: 4 }, { code: 4007, sci: "Bispora", common: "", category: 4 }, { code: 4008, sci: "Botryodiplodia", common: "", category: 4 }, { code: 4009, sci: "Ceratosporiella", common: "", category: 4 }, { code: 4010, sci: "Chaetomium", common: "", category: 4 }, { code: 4011, sci: "Cladosporium", common: "", category: 4 }, { code: 4012, sci: "Curvularia", common: "", category: 4 }, { code: 4013, sci: "Epicoccum", common: "", category: 4 }, { code: 4014, sci: "Erysiphales", common: "Powdery mildew", category: 4 }, { code: 4015, sci: "Fusarium", common: "", category: 4 }, { code: 4016, sci: "Helminthosporium/Drechslera", common: "", category: 4 }, { code: 4017, sci: "Leptosphaeria", common: "", category: 4 }, { code: 4018, sci: "Nigrospora", common: "", category: 4 }, { code: 4019, sci: "Periconia", common: "", category: 4 }, { code: 4020, sci: "Pithomyces", common: "", category: 4 }, { code: 4021, sci: "Pleospora", common: "", category: 4 }, { code: 4022, sci: "Polythrincium", common: "", category: 4 }, { code: 4023, sci: "Puccinia", common: "", category: 4 }, { code: 4024, sci: "Pucciniales", common: "Rusts", category: 4 }, { code: 4025, sci: "Rhizopus", common: "", category: 4 }, { code: 4026, sci: "Spegazzinia", common: "", category: 4 }, { code: 4027, sci: "Sporormiella", common: "", category: 4 }, { code: 4028, sci: "Stemphylium", common: "", category: 4 }, { code: 4029, sci: "Tetraploa", common: "", category: 4 }, { code: 4030, sci: "Torula", common: "", category: 4 }, { code: 4031, sci: "Trichoconis", common: "", category: 4 }, { code: 4032, sci: "Ulocladium", common: "", category: 4 }, { code: 4033, sci: "Ustilaginales", common: "Smuts", category: 4 }, { code: 4999, sci: "Unidentified fungal spore", common: "", category: 4 }, { code: 5001, sci: "Algae", common: "", category: 5 }, { code: 5002, sci: "Moss", common: "", category: 5 }, { code: 5003, sci: "Polypodiaceae", common: "Fern", category: 5 }, { code: 5004, sci: "Thelypteris", common: "Fern", category: 5 }, { code: 9001, sci: "Unidentified pollen", common: "", category: 9 }, { code: 9002, sci: "Unidentified spore", common: "", category: 9 }] };
    }
  });

  // netlify/functions/lib/retrospective-map.json
  var require_retrospective_map = __commonJS({
    "netlify/functions/lib/retrospective-map.json"(exports, module) {
      module.exports = {
        note: "Editable crosswalk for the retrospective archive, whose site and taxon columns are free text. After the first connection, /api/diagnostics lists every string that did not resolve under unmatchedSites, unmatchedTaxa and fuzzyMatches. Add them here and redeploy. Keys are matched after normalisation (lowercase, accents and punctuation stripped), so 'Cape Town' and 'cape-town' are the same key.",
        canonicalSites: [
          "Cape Town",
          "Bloemfontein",
          "Durban",
          "George",
          "Gqeberha",
          "JHB Central",
          "Kimberley",
          "Pretoria",
          "Potchefstroom"
        ],
        siteAliases: {
          cpt: "Cape Town",
          "cape town uct": "Cape Town",
          uct: "Cape Town",
          jhb: "JHB Central",
          "jhb central": "JHB Central",
          johannesburg: "JHB Central",
          joburg: "JHB Central",
          pta: "Pretoria",
          tshwane: "Pretoria",
          bfn: "Bloemfontein",
          bloem: "Bloemfontein",
          dbn: "Durban",
          ethekwini: "Durban",
          pe: "Gqeberha",
          "port elizabeth": "Gqeberha",
          "nelson mandela bay": "Gqeberha",
          kim: "Kimberley",
          "johannesburg central": "JHB Central",
          potch: "Potchefstroom",
          "potchefstroom nwu": "Potchefstroom",
          nwu: "Potchefstroom"
        },
        groupAliases: {
          tree: 1,
          trees: 1,
          "tree pollen": 1,
          arboreal: 1,
          grass: 2,
          grasses: 2,
          "grass pollen": 2,
          poaceae: 2,
          weed: 3,
          weeds: 3,
          herb: 3,
          herbs: 3,
          "weed pollen": 3,
          "weeds and herbs": 3,
          "non arboreal": 3,
          nap: 3,
          fungal: 4,
          fungi: 4,
          "fungal spore": 4,
          "fungal spores": 4,
          spore: 4,
          spores: 4,
          mould: 4,
          mold: 4,
          other: 5,
          "other biological particle": 5,
          algae: 5,
          moss: 5,
          fern: 5,
          unidentified: 9,
          unknown: 9,
          indeterminate: 9
        },
        taxonOverrides: {
          unidentified: 9001,
          "unidentified pollen": 9001,
          "unknown pollen": 9001,
          indeterminate: 9001,
          "unidentified spore": 9002,
          "unidentified fungal spore": 4999,
          umbelliferae: 3006,
          compositae: 3009,
          gramineae: 2001,
          helminthosporium: 4016,
          sporormia: 4027,
          oenotheracea: 3030,
          theylepteris: 5004,
          hippocastinaceae: 1025,
          stemphyllium: 4028,
          trichonis: 4031
        }
      };
    }
  });

  // netlify/functions/lib/retrospective-adapter.js
  var require_retrospective_adapter = __commonJS({
    "netlify/functions/lib/retrospective-adapter.js"(exports, module) {
      var REF = require_taxon_reference();
      var MAP = require_retrospective_map();
      var { conversionFactor, toConcentration, toRawCount, methodLabel } = require_conversion();
      var CATEGORY = {
        1: "Tree pollen",
        2: "Grass pollen",
        3: "Weed and herb pollen",
        4: "Fungal spore",
        5: "Other biological particle",
        9: "Unidentified"
      };
      var DAY_MS = 864e5;
      var blank = (v) => v === void 0 || v === null || String(v).trim() === "";
      function norm(s) {
        return String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\b(spp?|sp|type|cf|aff)\b\.?/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
      }
      var bySci = /* @__PURE__ */ new Map();
      var byCommon = /* @__PURE__ */ new Map();
      var byGenus = /* @__PURE__ */ new Map();
      for (const t of REF.taxa) {
        const s = norm(t.sci);
        if (s && !bySci.has(s)) bySci.set(s, t);
        const c = norm(t.common);
        if (c && !byCommon.has(c)) byCommon.set(c, t);
        const g = s.split(" ")[0];
        if (g && !byGenus.has(g)) byGenus.set(g, t);
      }
      var overrides = new Map(Object.entries(MAP.taxonOverrides || {}).map(([k, v]) => [norm(k), Number(v)]));
      var byCode = new Map(REF.taxa.map((t) => [t.code, t]));
      var siteAliases = new Map(Object.entries(MAP.siteAliases || {}).map(([k, v]) => [norm(k), v]));
      var canonicalSites = new Map((MAP.canonicalSites || []).map((n) => [norm(n), n]));
      var groupAliases = new Map(Object.entries(MAP.groupAliases || {}).map(([k, v]) => [norm(k), Number(v)]));
      function resolveSite(raw) {
        const n = norm(raw);
        if (!n) return { site: null, matched: false };
        if (siteAliases.has(n)) return { site: siteAliases.get(n), matched: true };
        if (canonicalSites.has(n)) return { site: canonicalSites.get(n), matched: true };
        const titled = String(raw).trim().replace(/\s+/g, " ").replace(/\b[a-z]/g, (c) => c.toUpperCase());
        return { site: titled, matched: false };
      }
      function resolveCategory(newGroup, oldCategory, taxon) {
        for (const raw of [newGroup, oldCategory]) {
          const n = norm(raw);
          if (n && groupAliases.has(n)) return groupAliases.get(n);
        }
        return taxon ? taxon.category : null;
      }
      function resolveTaxon(classification, commonName) {
        const cls = norm(classification), com = norm(commonName);
        for (const n of [cls, com]) {
          if (n && overrides.has(n)) {
            const t = byCode.get(overrides.get(n));
            if (t) return { taxon: t, tier: "override" };
          }
        }
        if (cls && bySci.has(cls)) return { taxon: bySci.get(cls), tier: "scientific" };
        if (com && byCommon.has(com)) return { taxon: byCommon.get(com), tier: "common" };
        if (cls && bySci.has(com)) return { taxon: bySci.get(com), tier: "scientific" };
        const genus = cls.split(" ")[0];
        if (genus && genus !== cls && byGenus.has(genus)) {
          return { taxon: byGenus.get(genus), tier: "genus" };
        }
        return { taxon: null, tier: "unresolved" };
      }
      function normaliseDate(raw) {
        if (blank(raw)) return null;
        const s = String(raw).trim().slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
        const m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
        if (m) return `${m[3]}-${String(m[2]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`;
        const d = new Date(s);
        return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
      }
      function transformRetrospective(records, opts = {}) {
        var _a, _b;
        const dataset = opts.dataset || "retrospective";
        const datasetLabel = opts.datasetLabel || "Retrospective";
        const countKind = String(opts.countKind || "raw").toLowerCase();
        const factor = conversionFactor(opts.conversionFactor);
        const diagnostics = {
          dataset,
          datasetLabel,
          schema: "retrospective",
          recordsSeen: 0,
          rowsUsed: 0,
          rowsMissingDate: 0,
          rowsMissingCount: 0,
          rowsMissingSite: 0,
          countKind,
          conversionFactorUsed: factor,
          derivedFromRawCount: 0,
          backDerivedFromStoredCount: 0,
          matchTiers: { override: 0, scientific: 0, common: 0, genus: 0, unresolved: 0 },
          unmatchedTaxa: [],
          unmatchedSites: [],
          fuzzyMatches: [],
          duplicateTaxonSameDay: [],
          dateMismatchWithDayNumber: 0
        };
        const unresolvedTaxa = /* @__PURE__ */ new Map(), unresolvedSites = /* @__PURE__ */ new Map(), fuzzy = /* @__PURE__ */ new Map();
        const out = /* @__PURE__ */ new Map(), taxaSeen = /* @__PURE__ */ new Map();
        for (const rec of records) {
          if (rec.redcap_repeat_instrument) continue;
          diagnostics.recordsSeen++;
          const date = normaliseDate(rec.day_date);
          if (!date) {
            diagnostics.rowsMissingDate++;
            continue;
          }
          if (blank(rec.site_location)) {
            diagnostics.rowsMissingSite++;
            continue;
          }
          const { site, matched: siteMatched } = resolveSite(rec.site_location);
          if (!siteMatched) {
            unresolvedSites.set(
              norm(rec.site_location),
              {
                value: String(rec.site_location).trim(),
                usedAs: site,
                rows: (((_a = unresolvedSites.get(norm(rec.site_location))) == null ? void 0 : _a.rows) || 0) + 1
              }
            );
          }
          if (blank(rec.count)) {
            diagnostics.rowsMissingCount++;
            continue;
          }
          const value = Number(String(rec.count).replace(/[, ]/g, ""));
          if (!Number.isFinite(value)) {
            diagnostics.rowsMissingCount++;
            continue;
          }
          let rawCount, conc;
          if (countKind === "concentration") {
            conc = value;
            rawCount = toRawCount(value, factor);
            diagnostics.backDerivedFromStoredCount++;
          } else {
            rawCount = value;
            conc = toConcentration(value, factor);
            diagnostics.derivedFromRawCount++;
          }
          const { taxon, tier } = resolveTaxon(rec.classification, rec.common_name);
          diagnostics.matchTiers[tier]++;
          if (!taxon) {
            const k = norm(rec.classification) + "|" + norm(rec.common_name);
            const prev = unresolvedTaxa.get(k);
            unresolvedTaxa.set(k, {
              classification: String(rec.classification || "").trim(),
              commonName: String(rec.common_name || "").trim(),
              newGroup: String(rec.new_group || "").trim(),
              rows: ((prev == null ? void 0 : prev.rows) || 0) + 1
            });
            continue;
          }
          if (tier === "genus") {
            const k = norm(rec.classification);
            fuzzy.set(k, {
              archiveValue: String(rec.classification).trim(),
              matchedTo: taxon.sci,
              code: taxon.code,
              rows: (((_b = fuzzy.get(k)) == null ? void 0 : _b.rows) || 0) + 1
            });
          }
          if (!blank(rec.day_number)) {
            const dow = ((/* @__PURE__ */ new Date(date + "T00:00:00Z")).getUTCDay() + 6) % 7 + 1;
            if (Number(rec.day_number) >= 1 && Number(rec.day_number) <= 7 && Number(rec.day_number) !== dow) diagnostics.dateMismatchWithDayNumber++;
          }
          const key = `${site}|${date}`;
          if (!out.has(key)) {
            out.set(key, {
              site,
              date,
              dataset,
              datasetLabel,
              // The archive records no sampling status, so every day it holds is treated as
              // sampled. Days it does not hold are unknown, not zero — see completenessKnown.
              status: 1,
              validHours: 24,
              reason: null,
              methodVersion: methodLabel("retrospective archive", factor),
              conversionFactor: factor,
              qcStatus: null,
              releaseStatus: 1,
              weekNumber: blank(rec.week_number) ? null : Number(rec.week_number),
              counts: {},
              raw: {}
            });
          }
          const obs = out.get(key);
          const cat = resolveCategory(rec.new_group, rec.old_category, taxon);
          if (cat && taxon.category !== cat && taxon.category !== 9) {
            diagnostics.matchTiers.categoryDisagreement = (diagnostics.matchTiers.categoryDisagreement || 0) + 1;
          }
          if (obs.counts[taxon.code] !== void 0) {
            diagnostics.duplicateTaxonSameDay.push({ site, date, taxon: taxon.sci });
          }
          obs.counts[taxon.code] = (obs.counts[taxon.code] || 0) + conc;
          obs.raw[taxon.code] = (obs.raw[taxon.code] || 0) + rawCount;
          diagnostics.rowsUsed++;
          if (!taxaSeen.has(taxon.code)) taxaSeen.set(taxon.code, __spreadValues({}, taxon));
        }
        diagnostics.unmatchedTaxa = [...unresolvedTaxa.values()].sort((a, b) => b.rows - a.rows).slice(0, 60);
        diagnostics.unmatchedSites = [...unresolvedSites.values()].sort((a, b) => b.rows - a.rows);
        diagnostics.fuzzyMatches = [...fuzzy.values()].sort((a, b) => b.rows - a.rows).slice(0, 60);
        diagnostics.duplicateTaxonSameDay = diagnostics.duplicateTaxonSameDay.slice(0, 50);
        const observations = [...out.values()].sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
        let gapDays = 0, spanDays = 0;
        const bySite = /* @__PURE__ */ new Map();
        for (const o of observations) {
          if (!bySite.has(o.site)) bySite.set(o.site, []);
          bySite.get(o.site).push(o.date);
        }
        for (const dates of bySite.values()) {
          const first = Date.parse(dates[0]), last = Date.parse(dates[dates.length - 1]);
          const span2 = Math.round((last - first) / DAY_MS) + 1;
          spanDays += span2;
          gapDays += span2 - new Set(dates).size;
        }
        diagnostics.calendarSpanDays = spanDays;
        diagnostics.calendarGapDays = gapDays;
        diagnostics.siteDaysProduced = observations.length;
        return {
          payload: {
            source: "redcap",
            dataset,
            datasetLabel,
            schema: "retrospective",
            generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
            provisional: true,
            conversionFactor: factor,
            // Absent days are unknown, not zero, so a completeness percentage would be a fiction.
            completenessKnown: false,
            provisionalReason: `${datasetLabel}: converted counts are derived as raw count x ${factor}, the same basis as the prospective project. The archive records no flow rate, no proportion of slide analysed and no sampling status, so the factor is a network convention rather than a measured value. Days absent from the archive are unknown rather than zero, so completeness is not reported.`,
            sites: [...new Set(observations.map((o) => o.site))].sort(),
            categories: CATEGORY,
            taxa: [...taxaSeen.values()].sort((a, b) => a.code - b.code),
            observations
          },
          diagnostics
        };
      }
      function looksRetrospective(records) {
        if (!records.length) return false;
        const keys = /* @__PURE__ */ new Set();
        for (const r of records.slice(0, 25)) for (const k in r) keys.add(k);
        return keys.has("site_location") && keys.has("classification") && (keys.has("new_group") || keys.has("old_category"));
      }
      var FIELDS = [
        "record_id",
        "site_location",
        "old_category",
        "new_group",
        "classification",
        "common_name",
        "count",
        "day_number",
        "week_number",
        "day_date"
      ];
      module.exports = {
        transformRetrospective,
        looksRetrospective,
        FIELDS,
        // exported for tests and for the mapping-helper script
        norm,
        resolveTaxon,
        resolveSite
      };
    }
  });

  // netlify/functions/lib/dispatch.js
  var require_dispatch = __commonJS({
    "netlify/functions/lib/dispatch.js"(exports, module) {
      "use strict";
      var { conversionFactor, toConcentration, methodLabel } = require_conversion();
      var { transformGrid, looksGrid } = require_grid_adapter();
      var { transformLegacy, looksLegacy } = require_legacy_adapter();
      var { transformRetrospective, looksRetrospective } = require_retrospective_adapter();
      var CATEGORY = {
        1: "Tree pollen",
        2: "Grass pollen",
        3: "Weed and herb pollen",
        4: "Fungal spore",
        5: "Other biological particle",
        9: "Unidentified"
      };
      var V2_SITES = {
        1: "Cape Town",
        2: "Bloemfontein",
        3: "Durban",
        4: "George",
        5: "Gqeberha",
        6: "JHB Central",
        7: "Kimberley",
        8: "Pretoria"
      };
      function transformV2(records, opts) {
        const { minRelease, includeFailed } = opts;
        const uniform = opts.uniform !== false;
        const factor = conversionFactor(opts.conversionFactor);
        const dataset = opts.dataset || "primary";
        const datasetLabel = opts.datasetLabel || dataset;
        const diagnostics = {
          dataset,
          datasetLabel,
          schema: "v2",
          recordsSeen: 0,
          dayInstances: 0,
          taxonInstances: 0,
          withheldByReleaseStatus: 0,
          withheldByFailedQc: 0,
          rowsMissingDate: 0,
          uniformConversion: uniform,
          conversionFactorUsed: uniform ? factor : null,
          projectFactorsSeen: {}
        };
        const meta = /* @__PURE__ */ new Map();
        for (const r of records) {
          if (r.redcap_repeat_instrument) continue;
          diagnostics.recordsSeen++;
          const m = meta.get(r.record_id) || {};
          if (r.site) m.site = V2_SITES[Number(r.site)] || String(r.site);
          if (r.conversion_factor) m.conversionFactor = Number(r.conversion_factor);
          if (r.method_version) m.methodVersion = String(r.method_version);
          if (r.qc_status) m.qcStatus = Number(r.qc_status);
          if (r.release_status) m.releaseStatus = Number(r.release_status);
          meta.set(r.record_id, m);
        }
        const days = /* @__PURE__ */ new Map();
        for (const r of records) {
          if (r.redcap_repeat_instrument !== "daily_sample_status" || !r.day_date) continue;
          diagnostics.dayInstances++;
          days.set(`${r.record_id}|${r.day_date}`, {
            status: Number(r.day_status || 1),
            validHours: r.valid_hours === "" || r.valid_hours == null ? 24 : Number(r.valid_hours),
            reason: r.day_reason ? Number(r.day_reason) : null
          });
        }
        const out = /* @__PURE__ */ new Map();
        const taxaSeen = /* @__PURE__ */ new Map();
        const ensure = (site, date, day, m) => {
          var _a, _b, _c, _d, _e;
          const key = `${site}|${date}`;
          if (!out.has(key)) {
            out.set(key, {
              site,
              date,
              dataset,
              datasetLabel,
              status: day.status,
              validHours: day.validHours,
              reason: (_a = day.reason) != null ? _a : null,
              methodVersion: uniform ? methodLabel("prospective v2", factor) : (_b = m.methodVersion) != null ? _b : null,
              conversionFactor: uniform ? factor : (_c = m.conversionFactor) != null ? _c : null,
              qcStatus: (_d = m.qcStatus) != null ? _d : null,
              releaseStatus: (_e = m.releaseStatus) != null ? _e : null,
              counts: {},
              raw: {}
            });
          }
          return out.get(key);
        };
        for (const r of records) {
          if (r.redcap_repeat_instrument !== "taxon_count") continue;
          diagnostics.taxonInstances++;
          const m = meta.get(r.record_id) || {};
          if (m.releaseStatus && m.releaseStatus < minRelease) {
            diagnostics.withheldByReleaseStatus++;
            continue;
          }
          if (!includeFailed && m.qcStatus === 3) {
            diagnostics.withheldByFailedQc++;
            continue;
          }
          if (!r.tc_date || !r.tc_taxon) {
            diagnostics.rowsMissingDate++;
            continue;
          }
          const day = days.get(`${r.record_id}|${r.tc_date}`) || { status: 1, validHours: 24, reason: null };
          const obs = ensure(m.site || "Unknown", r.tc_date, day, m);
          const code = Number(r.tc_taxon);
          const rawCount = Number(r.tc_raw_count || 0);
          const conc = uniform ? toConcentration(rawCount, factor) : r.tc_concentration !== "" && r.tc_concentration != null ? Number(r.tc_concentration) : rawCount * (m.conversionFactor || 0) * (24 / Math.max(1, day.validHours));
          if (uniform && m.conversionFactor) {
            diagnostics.projectFactorsSeen[m.conversionFactor] = (diagnostics.projectFactorsSeen[m.conversionFactor] || 0) + 1;
          }
          obs.counts[code] = (obs.counts[code] || 0) + (Number.isFinite(conc) ? conc : 0);
          obs.raw[code] = (obs.raw[code] || 0) + (Number.isFinite(rawCount) ? rawCount : 0);
          if (!taxaSeen.has(code)) {
            taxaSeen.set(code, { code, sci: String(code), common: "", category: Math.floor(code / 1e3) });
          }
        }
        for (const [k, d] of days) {
          const [recordId, date] = k.split("|");
          const m = meta.get(recordId) || {};
          if (m.releaseStatus && m.releaseStatus < minRelease) continue;
          ensure(m.site || "Unknown", date, d, m);
        }
        const observations = [...out.values()].sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
        diagnostics.siteDaysProduced = observations.length;
        return {
          payload: {
            source: "redcap",
            dataset,
            datasetLabel,
            schema: "v2",
            generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
            minReleaseStatus: minRelease,
            provisional: minRelease < 2,
            conversionFactor: uniform ? factor : null,
            sites: [...new Set(observations.map((o) => o.site))].sort(),
            categories: CATEGORY,
            taxa: [...taxaSeen.values()].sort((a, b) => a.code - b.code),
            observations
          },
          diagnostics
        };
      }
      function detectSchema2(records) {
        return looksGrid(records) ? "grid" : looksRetrospective(records) ? "retrospective" : looksLegacy(records) ? "legacy" : "v2";
      }
      function transformRecords2(records, config) {
        const schema = !config.schema || config.schema === "auto" ? detectSchema2(records) : config.schema;
        const common = { dataset: config.dataset, datasetLabel: config.label };
        const result = schema === "grid" ? transformGrid(records, __spreadProps(__spreadValues({}, common), { conversionFactor: config.factor })) : schema === "retrospective" ? transformRetrospective(records, __spreadProps(__spreadValues({}, common), {
          countKind: config.countKind,
          conversionFactor: config.factor
        })) : schema === "legacy" ? transformLegacy(records, __spreadProps(__spreadValues({}, common), { conversionFactor: config.factor })) : transformV2(records, __spreadProps(__spreadValues({}, common), {
          conversionFactor: config.factor,
          uniform: config.uniform !== false,
          minRelease: config.minRelease == null ? 2 : config.minRelease,
          includeFailed: Boolean(config.includeFailed)
        }));
        result.diagnostics.schemaForced = config.schema && config.schema !== "auto" ? config.schema : null;
        result.diagnostics.rawRecordsReturned = records.length;
        result.diagnostics.export = records._meta || null;
        result.diagnostics.priority = config.priority;
        return result;
      }
      function mergeSources3(results) {
        const byKey = /* @__PURE__ */ new Map();
        const conflicts = [];
        const taxa = /* @__PURE__ */ new Map();
        for (const { payload, config } of results) {
          for (const t of payload.taxa) if (!taxa.has(t.code)) taxa.set(t.code, t);
          for (const o of payload.observations) {
            const key = `${o.site}|${o.date}`;
            const held = byKey.get(key);
            if (!held) {
              byKey.set(key, { obs: o, priority: config.priority });
              continue;
            }
            conflicts.push({
              site: o.site,
              date: o.date,
              datasets: [held.obs.datasetLabel, o.datasetLabel],
              kept: held.priority >= config.priority ? held.obs.datasetLabel : o.datasetLabel,
              taxaInKept: Object.keys(held.priority >= config.priority ? held.obs.counts : o.counts).length,
              taxaInDropped: Object.keys(held.priority >= config.priority ? o.counts : held.obs.counts).length
            });
            if (config.priority > held.priority) byKey.set(key, { obs: o, priority: config.priority });
          }
        }
        const observations = [...byKey.values()].map((v) => v.obs).sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
        const boundaries = [];
        const bySite = /* @__PURE__ */ new Map();
        for (const o of observations) {
          if (!bySite.has(o.site)) bySite.set(o.site, []);
          bySite.get(o.site).push(o);
        }
        for (const [site, arr] of bySite) {
          for (let i = 1; i < arr.length; i++) {
            if (arr[i].dataset !== arr[i - 1].dataset) {
              boundaries.push({
                site,
                date: arr[i].date,
                from: arr[i - 1].datasetLabel,
                to: arr[i].datasetLabel,
                fromMethod: arr[i - 1].methodVersion,
                toMethod: arr[i].methodVersion
              });
            }
          }
        }
        const datasets = results.map((r) => {
          var _a;
          return {
            dataset: r.payload.dataset,
            label: r.payload.datasetLabel,
            schema: r.payload.schema,
            priority: r.config.priority,
            siteDays: r.payload.observations.length,
            conversionFactor: (_a = r.payload.conversionFactor) != null ? _a : null,
            provisional: Boolean(r.payload.provisional),
            completenessKnown: r.payload.completenessKnown !== false,
            provisionalReason: r.payload.provisionalReason || null
          };
        });
        const anyProvisional = results.some((r) => r.payload.provisional);
        const factors = [...new Set(results.map((r) => r.payload.conversionFactor).filter(Boolean))];
        return {
          source: "redcap",
          schema: results.length === 1 ? results[0].payload.schema : "mixed",
          generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
          // One basis across every source: converted count = raw count x factor.
          conversionFactor: factors.length === 1 ? factors[0] : null,
          conversionFactorsInUse: factors,
          conversionBasis: factors.length === 1 ? `All values are converted counts, derived as raw count x ${factors[0]}.` : `Warning: sources are using different conversion factors (${factors.join(", ")}). Values are not comparable until this is reconciled.`,
          datasets,
          boundaries,
          provisional: anyProvisional,
          provisionalReason: anyProvisional ? results.filter((r) => r.payload.provisional).map((r) => `${String(r.payload.provisionalReason || "").startsWith(r.payload.datasetLabel) ? "" : r.payload.datasetLabel + ": "}${r.payload.provisionalReason || "method details unavailable, treat concentrations as provisional."}`).join(" ") : null,
          sites: [...new Set(observations.map((o) => o.site))].sort(),
          categories: CATEGORY,
          taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
          observations,
          _conflicts: conflicts
        };
      }
      module.exports = {
        CATEGORY,
        V2_SITES,
        transformV2,
        detectSchema: detectSchema2,
        transformRecords: transformRecords2,
        mergeSources: mergeSources3
      };
    }
  });

  // netlify/functions/lib/csv.js
  var require_csv = __commonJS({
    "netlify/functions/lib/csv.js"(exports, module) {
      function parseCsv2(text) {
        var _a;
        if (!text) return [];
        if (text.charCodeAt(0) === 65279) text = text.slice(1);
        const rows = [];
        let row = [], field = "", inQuotes = false;
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          if (inQuotes) {
            if (c === '"') {
              if (text[i + 1] === '"') {
                field += '"';
                i++;
              } else inQuotes = false;
            } else field += c;
          } else if (c === '"') {
            inQuotes = true;
          } else if (c === ",") {
            row.push(field);
            field = "";
          } else if (c === "\n") {
            row.push(field);
            rows.push(row);
            row = [];
            field = "";
          } else if (c !== "\r") {
            field += c;
          }
        }
        if (field.length || row.length) {
          row.push(field);
          rows.push(row);
        }
        if (!rows.length) return [];
        const head = rows.shift().map((h) => h.trim());
        const out = [];
        for (const r of rows) {
          if (r.length === 1 && r[0] === "") continue;
          const o = {};
          for (let i = 0; i < head.length; i++) o[head[i]] = (_a = r[i]) != null ? _a : "";
          out.push(o);
        }
        return out;
      }
      module.exports = { parseCsv: parseCsv2 };
    }
  });

  // public/assets/deploy-probe.js
  var deploy_probe_exports = {};
  __export(deploy_probe_exports, {
    runDeployProbes: () => runDeployProbes
  });
  function probe(url) {
    return __async(this, null, function* () {
      const started = Date.now();
      const ctl = typeof AbortController === "function" ? new AbortController() : null;
      const timer = setTimeout(() => ctl && ctl.abort(), PROBE_MS);
      try {
        const res = yield fetch(url, {
          cache: "no-store",
          headers: { accept: "application/json" },
          signal: ctl ? ctl.signal : void 0
        });
        const text = (yield res.text()).slice(0, 4e3);
        return {
          url,
          status: res.status,
          ms: Date.now() - started,
          text,
          type: res.headers.get("content-type") || ""
        };
      } catch (e) {
        return {
          url,
          status: 0,
          ms: Date.now() - started,
          error: e && e.name === "AbortError" ? `no answer within ${PROBE_MS / 1e3}s` : String(e && e.message || e)
        };
      } finally {
        clearTimeout(timer);
      }
    });
  }
  function isFunction(r) {
    if (!r || r.status !== 200) return false;
    if (/text\/html/i.test(r.type)) return false;
    try {
      JSON.parse(r.text);
      return true;
    } catch (e) {
      return false;
    }
  }
  function runDeployProbes() {
    return __async(this, null, function* () {
      const [api, direct, toml] = yield Promise.all([
        probe("/api/health?probe=0"),
        probe("/.netlify/functions/health?probe=0"),
        probe("/netlify.toml")
      ]);
      return { api, direct, toml, verdict: verdictFor(api, direct, toml) };
    });
  }
  function verdictFor(api, direct, toml) {
    const apiOk = isFunction(api);
    const directOk = isFunction(direct);
    const tomlServed = toml.status === 200 && !/text\/html/i.test(toml.type || "") && /^\s*(#|\[build\])/m.test(toml.text || "") && /\[\[redirects\]\]|publish\s*=/.test(toml.text || "");
    if (tomlServed) {
      return {
        cause: "publish-directory",
        title: "Netlify is publishing your whole repository as the website.",
        detail: "netlify.toml can be downloaded from the live site, which should never be possible. The publish directory is set to the repository root instead of the public folder, so the config file and the function source are being served as static files \u2014 and the build that creates the functions is not running.",
        fix: [
          "Netlify \u2192 Site configuration \u2192 Build & deploy \u2192 Build settings.",
          "Set Base directory to the folder that contains netlify.toml (blank if netlify.toml is at the top of the repository).",
          "Clear Publish directory and Build command so netlify.toml provides them.",
          "Deploys \u2192 Trigger deploy \u2192 Clear cache and deploy site."
        ]
      };
    }
    if (!apiOk && directOk) {
      return {
        cause: "redirects-missing",
        title: "The functions are deployed, but netlify.toml is being ignored.",
        detail: "/.netlify/functions/health answers, so the functions built and work. /api/health does not, and that path exists only because netlify.toml creates it. Netlify looks for netlify.toml in the site's base directory only \u2014 if the project sits in a subfolder of the repository and the base directory is blank, the file is never read.",
        fix: [
          "Netlify \u2192 Site configuration \u2192 Build & deploy \u2192 Build settings.",
          "Set Base directory to the folder holding netlify.toml \u2014 if your repository contains a sapnet-dashboard folder, that is the value.",
          "Deploys \u2192 Trigger deploy \u2192 Clear cache and deploy site."
        ]
      };
    }
    if (!apiOk && !directOk) {
      return {
        cause: "no-functions",
        title: "No serverless functions are deployed on this site.",
        detail: "Neither /api/health nor /.netlify/functions/health exists, so there is nothing behind either path. The dashboard's static files are being served correctly, which means the deploy published the public folder without ever running the build that bundles the functions. A drag-and-drop deploy does exactly this: it uploads files and runs nothing.",
        fix: [
          "The site must be connected to the Git repository, not uploaded by hand.",
          "Netlify \u2192 Site configuration \u2192 Build & deploy \u2192 Build settings: Base directory = the folder holding netlify.toml, Build command = npm run build, Publish directory = public, Functions directory = netlify/functions.",
          'Check the deploy log for "Packaging Functions from netlify/functions" \u2014 if that line is absent, Netlify never saw the functions.',
          "Deploys \u2192 Trigger deploy \u2192 Clear cache and deploy site."
        ]
      };
    }
    let parsed = null;
    try {
      parsed = JSON.parse(api.text);
    } catch (e) {
    }
    if (parsed && parsed.redcapConfigured === false) {
      return {
        cause: "no-tokens",
        title: "The functions are working. REDCap tokens are not reaching them.",
        detail: "/api/health answers and reports that no token is configured. Netlify passes environment variables to functions at deploy time, so a variable added after the last deploy is not there yet.",
        fix: [
          "Netlify \u2192 Site configuration \u2192 Environment variables.",
          "REDCAP_URL, REDCAP_SOURCES, and a REDCAP_TOKEN_<KEY> for each project.",
          "Scope must include Functions. A variable scoped to Builds only is invisible here.",
          "Deploys \u2192 Trigger deploy \u2192 Clear cache and deploy site: new values need a deploy."
        ]
      };
    }
    const slow = parsed && (parsed.sources || []).filter((s) => s.problem);
    if (slow && slow.length) {
      return {
        cause: "export-too-slow",
        title: `${slow.map((s) => s.label || s.key).join(" and ")} cannot be exported in time.`,
        detail: "The functions work and REDCap answers, but a full export of this project takes longer than a serverless function is allowed to run. " + slow.map((s) => s.problem).join(" "),
        fix: [
          'Freeze the slow project: run "npm run archive" locally against its export file.',
          "Commit public/data/archive.json.",
          "Remove that project's key from REDCAP_SOURCES, leaving the fast one live.",
          "The dashboard then serves the history as a static file and keeps the current project on the API, with Refresh re-exporting only what changes."
        ]
      };
    }
    return {
      cause: "working",
      title: "The API plumbing is working.",
      detail: "Both /api/health and the function behind it answer, and health reports no problem. If the dashboard is still showing demo data, the failure is in /api/observations rather than in the deployment.",
      fix: ["Open /api/observations directly and read what it returns."]
    };
  }
  var PROBE_MS;
  var init_deploy_probe = __esm({
    "public/assets/deploy-probe.js"() {
      PROBE_MS = 8e3;
    }
  });

  // public/assets/data.js
  var BANDS = {
    1: [15, 90, 1500],
    // trees
    2: [5, 20, 200],
    // grass
    3: [10, 50, 500],
    // weeds
    4: [900, 2500, 25e3],
    // moulds
    pollen: [15, 90, 1500],
    all: [900, 2500, 25e3]
  };
  var REFERENCE_RANGES = [
    { label: "Grass", low: "0\u20135", moderate: "6\u201320", high: "21\u2013200" },
    { label: "Trees", low: "0\u201315", moderate: "16\u201390", high: "91\u20131500" },
    { label: "Weeds", low: "0\u201310", moderate: "10\u201350", high: "51\u2013500" },
    { label: "Moulds", low: "0\u2013900", moderate: "900\u20132500", high: "2500\u201325000" }
  ];
  var BANDNAME = ["Low", "Moderate", "High", "Very high"];
  var bandOf = (v, key) => {
    const t = BANDS[key] || BANDS.pollen;
    return v < t[0] ? 0 : v < t[1] ? 1 : v < t[2] ? 2 : 3;
  };
  function fetchWithTimeout(_0, _1) {
    return __async(this, arguments, function* (url, ms, init2 = {}) {
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), ms);
      try {
        return yield fetch(url, __spreadProps(__spreadValues({}, init2), { signal: ctl.signal }));
      } finally {
        clearTimeout(timer);
      }
    });
  }
  function taxonReference() {
    return __async(this, null, function* () {
      try {
        const r = yield fetchWithTimeout("/data/taxa.json", 5e3);
        if (r.ok) {
          const d = yield r.json();
          return new Map(d.taxa.map((t) => [Number(t.code), t]));
        }
      } catch (e) {
        console.warn("taxa.json unavailable:", e.message);
      }
      return /* @__PURE__ */ new Map();
    });
  }
  var LIVE_TIMEOUT_MS = 2e4;
  var PLAN_TIMEOUT_MS = 25e3;
  var CHUNK_TIMEOUT_MS = 25e3;
  function loadData() {
    return __async(this, arguments, function* (onStatus = () => {
    }, opts = {}) {
      onStatus("Contacting REDCap\u2026");
      const started = Date.now();
      let liveError = null;
      const slow = setTimeout(
        () => onStatus("REDCap is taking a while \u2014 a full export of a wide instrument is slow\u2026"),
        6e3
      );
      let live = null;
      try {
        const url = "/api/observations" + (opts.force ? "?refresh=1" : "");
        const r = yield fetchWithTimeout(
          url,
          LIVE_TIMEOUT_MS,
          { headers: { Accept: "application/json" }, cache: opts.force ? "no-store" : "default" }
        );
        if (r.ok) {
          onStatus("Reading response\u2026");
          const d = yield r.json();
          if (d.observations && d.observations.length) live = d;
          else liveError = "REDCap returned no observations.";
        } else if (r.status === 501) {
          liveError = null;
        } else {
          const e = yield r.json().catch(() => ({}));
          liveError = e.message || `API returned ${r.status}`;
        }
      } catch (e) {
        liveError = e.name === "AbortError" ? `No response from /api/observations within ${LIVE_TIMEOUT_MS / 1e3}s.` : e.message;
      }
      clearTimeout(slow);
      onStatus("Loading the historical archive\u2026");
      const archive = yield loadArchive();
      if (live) {
        const merged = archive ? mergeSources(archive, live) : live;
        const db2 = yield index(merged);
        db2.archiveUsed = Boolean(archive);
        if (live.partial) db2.partialSources = live.sourcesMissing || [];
        return db2;
      }
      if (liveError) console.warn("Live data unavailable:", liveError);
      if (archive) {
        const db2 = yield index(archive);
        db2.liveError = liveError;
        db2.archiveOnly = true;
        return db2;
      }
      onStatus("Falling back to the committed snapshot\u2026");
      try {
        const r = yield fetchWithTimeout("/data/observations.json", 5e3);
        if (r.ok) {
          const d = yield r.json();
          if (d.observations && d.observations.length) {
            const db2 = yield index(__spreadProps(__spreadValues({}, d), { source: "file" }));
            db2.liveError = liveError;
            return db2;
          }
        }
      } catch (e) {
      }
      onStatus("Using the built-in demo dataset\u2026");
      const db = yield index(demoDataset());
      db.liveError = liveError;
      db.liveElapsedMs = Date.now() - started;
      return db;
    });
  }
  function loadArchive() {
    return __async(this, null, function* () {
      try {
        const r = yield fetchWithTimeout("/data/archive.json", 1e4);
        if (!r.ok) return null;
        const d = yield r.json();
        if (d.observations && d.observations.length) return d;
      } catch (e) {
        console.warn("archive.json unavailable:", e.message);
      }
      return null;
    });
  }
  function mergeSources(archive, live) {
    const byKey = /* @__PURE__ */ new Map();
    for (const o of archive.observations) byKey.set(`${o.site}|${o.date}`, o);
    let overlaps = 0;
    for (const o of live.observations) {
      const k = `${o.site}|${o.date}`;
      if (byKey.has(k)) overlaps++;
      byKey.set(k, o);
    }
    const taxa = /* @__PURE__ */ new Map();
    for (const t of [...archive.taxa || [], ...live.taxa || []]) {
      if (!taxa.has(Number(t.code))) taxa.set(Number(t.code), t);
    }
    const datasets = [...live.datasets || []];
    for (const d of archive.datasets || []) {
      if (!datasets.some((x) => x.dataset === d.dataset)) datasets.push(d);
    }
    const observations = [...byKey.values()].sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
    return __spreadProps(__spreadValues({}, live), {
      datasets,
      taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
      observations,
      sites: [...new Set(observations.map((o) => o.site))].sort(),
      archiveOverlaps: overlaps,
      archiveGeneratedAt: archive.generatedAt || null
    });
  }
  function loadChunked(_0) {
    return __async(this, arguments, function* (sourceKey, onProgress = () => {
    }, opts = {}) {
      const concurrency = opts.concurrency || 3;
      const planRes = yield fetchWithTimeout(
        `/api/observations?plan=1&source=${encodeURIComponent(sourceKey)}`,
        PLAN_TIMEOUT_MS,
        { headers: { Accept: "application/json" } }
      );
      if (!planRes.ok) {
        const e = yield planRes.json().catch(() => ({}));
        throw new Error(e.message || `Could not plan the export: HTTP ${planRes.status}`);
      }
      const plan = yield planRes.json();
      if (!plan.ids || !plan.ids.length) throw new Error(`${sourceKey} has no records.`);
      const slices = [];
      for (let i = 0; i < plan.ids.length; i += plan.chunkSize) {
        slices.push(plan.ids.slice(i, i + plan.chunkSize));
      }
      const payloads = [];
      let done = 0;
      let failed = 0;
      function worker(queue2) {
        return __async(this, null, function* () {
          while (queue2.length) {
            const ids = queue2.shift();
            try {
              const res = yield fetchWithTimeout("/api/observations", CHUNK_TIMEOUT_MS, {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({ source: sourceKey, ids })
              });
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              payloads.push(yield res.json());
            } catch (e) {
              failed++;
              console.warn(`Chunk failed for ${sourceKey}:`, e.message);
            }
            onProgress(++done, slices.length, failed);
          }
        });
      }
      const queue = slices.slice();
      yield Promise.all(Array.from(
        { length: Math.min(concurrency, queue.length) },
        () => worker(queue)
      ));
      if (!payloads.length) throw new Error(`Every chunk of ${sourceKey} failed.`);
      return { payload: combineChunks(payloads), chunks: slices.length, failed };
    });
  }
  function combineChunks(payloads) {
    const base = payloads[0];
    const observations = [];
    const taxa = /* @__PURE__ */ new Map();
    for (const p of payloads) {
      observations.push(...p.observations);
      for (const t of p.taxa || []) if (!taxa.has(Number(t.code))) taxa.set(Number(t.code), t);
    }
    observations.sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
    const siteDays = observations.length;
    return __spreadProps(__spreadValues({}, base), {
      observations,
      taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
      sites: [...new Set(observations.map((o) => o.site))].sort(),
      datasets: (base.datasets || []).map((d) => __spreadProps(__spreadValues({}, d), { siteDays })),
      chunk: void 0
    });
  }
  function indexPayload(payload) {
    return __async(this, null, function* () {
      const db = yield index(payload);
      db.source = payload.source;
      db.importedFiles = payload.importedFiles || null;
      db.importProblems = payload.importProblems || null;
      db.importedAt = payload.importedAt || null;
      return db;
    });
  }
  function index(d) {
    return __async(this, null, function* () {
      const ref = yield taxonReference();
      const taxaByCode = new Map(d.taxa.map((t) => {
        var _a, _b;
        const code = Number(t.code);
        const known = ref.get(code);
        return [code, {
          code,
          sci: known && known.sci || t.sci || String(code),
          common: known && known.common || t.common || "",
          category: (_b = (_a = t.category) != null ? _a : known && known.category) != null ? _b : Math.floor(code / 1e3)
        }];
      }));
      const bySite = /* @__PURE__ */ new Map();
      for (const o of d.observations) {
        if (!bySite.has(o.site)) bySite.set(o.site, []);
        bySite.get(o.site).push(o);
      }
      for (const arr of bySite.values()) {
        arr.sort((a, b) => a.date.localeCompare(b.date));
        for (const o of arr) o.ts = Date.parse(o.date + "T00:00:00Z");
      }
      const datasets = d.datasets || [...new Set(d.observations.map((o) => o.datasetLabel).filter(Boolean))].map((label) => ({ label, dataset: label, completenessKnown: true }));
      return __spreadProps(__spreadValues({}, d), { taxaByCode, bySite, datasets, sites: [...bySite.keys()].sort() });
    });
  }
  var DEMO_TAXA = [
    [1016, "Cupressaceae", "Cypress", 1, 200, 38, 120],
    [1041, "Platanus", "Plane", 1, 255, 26, 180],
    [1045, "Quercus", "Oak", 1, 268, 25, 95],
    [1038, "Oleaceae", "Olive family", 1, 288, 30, 140],
    [1034, "Moraceae", "Mulberry family", 1, 240, 24, 70],
    [1040, "Pinus", "Pine", 1, 272, 34, 60],
    [2001, "Poaceae", "Grass", 2, 330, 72, 105],
    [2002, "Zea mays", "Maize", 2, 20, 28, 14],
    [3009, "Asteraceae", "Daisy family", 3, 80, 55, 26],
    [3015, "Chenopodiaceae", "Goosefoot", 3, 60, 48, 22],
    [3034, "Plantaginaceae", "Plantain", 3, 330, 60, 18],
    [3007, "Artemisia", "Mugwort", 3, 95, 34, 12],
    [4012, "Cladosporium", "", 4, 80, 120, 2600],
    [4001, "Alternaria", "", 4, 70, 70, 220],
    [4004, "Ascospores", "", 4, 120, 95, 700],
    [4006, "Basidiospores", "", 4, 110, 100, 540],
    [4014, "Epicoccum", "", 4, 95, 60, 90]
  ];
  var DEMO_SITES = {
    "Cape Town": [1.15, 0.85, 1.05, 0.8],
    "Bloemfontein": [0.75, 1.25, 0.95, 0.55],
    "Durban": [0.7, 1.05, 0.8, 1.7],
    "George": [0.95, 1, 0.85, 1.25],
    "Gqeberha": [0.9, 1.1, 1, 0.95],
    "JHB Central": [1.25, 1.15, 1.05, 0.85],
    "Kimberley": [0.6, 1.1, 1.2, 0.5],
    "Pretoria": [1.35, 1.05, 1, 0.9],
    "Potchefstroom": [1.6, 0.9, 0.95, 0.8]
  };
  var REASONS = {
    1: "Trap or equipment failure",
    2: "Power outage",
    3: "Slide damaged or lost",
    4: "No staff available",
    5: "Slide not yet read",
    6: "Other (see notes)"
  };
  var FACTOR = 0.72;
  function demoDataset() {
    let seed = 20261101;
    const rnd = () => {
      seed = seed * 1103515245 + 12345 & 2147483647;
      return seed / 2147483647;
    };
    const DAY2 = 864e5;
    const start = Date.UTC(2019, 0, 7);
    const now = /* @__PURE__ */ new Date();
    const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const cutover = Date.UTC(2026, 0, 5);
    const doy = (d) => Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / DAY2);
    const observations = [];
    for (const [site, mod] of Object.entries(DEMO_SITES)) {
      for (let t = start; t <= end; t += DAY2) {
        const d = new Date(t), k = doy(d);
        const retro = t < cutover;
        if (retro && rnd() < 0.2) continue;
        let status = 1, validHours = 24, reason = null, pendingRead = false;
        if (!retro) {
          const r = rnd();
          if (r < 0.03) {
            status = 3;
            validHours = 0;
            reason = 1 + Math.floor(rnd() * 4);
          } else if (r < 0.045) {
            status = 3;
            validHours = 0;
            reason = 5;
            pendingRead = true;
          }
        }
        const raw = {}, counts = {};
        if (status !== 3) {
          for (const [code, , , cat, peak, spread, amp] of DEMO_TAXA) {
            let dist = Math.abs(k - peak);
            dist = Math.min(dist, 365 - dist);
            let v = amp * Math.exp(-(dist * dist) / (2 * spread * spread)) * mod[cat - 1];
            v *= 0.45 + 1.35 * rnd();
            if (rnd() < 0.1) v *= 2.3;
            v *= 1 + 0.035 * (d.getUTCFullYear() - 2019);
            const rc = Math.round(v);
            if (rc > 0) {
              raw[code] = rc;
              counts[code] = rc * FACTOR;
            }
          }
        }
        observations.push({
          site,
          date: new Date(t).toISOString().slice(0, 10),
          dataset: retro ? "retrospective" : "prospective",
          datasetLabel: retro ? "Retrospective archive" : "Prospective",
          status,
          validHours,
          reason,
          reasonLabel: reason ? REASONS[reason] : null,
          pendingRead,
          methodVersion: `${retro ? "retrospective archive" : "prospective grid"}, converted count = raw x ${FACTOR}`,
          conversionFactor: FACTOR,
          raw,
          counts
        });
      }
    }
    return {
      source: "demo",
      schema: "mixed",
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      conversionFactor: FACTOR,
      conversionFactorsInUse: [FACTOR],
      conversionBasis: `All values are converted counts, derived as raw count x ${FACTOR}.`,
      provisional: true,
      provisionalReason: "Demonstration data. Neither project records measured flow rate or valid sampling hours, so the conversion factor is a network convention rather than a measured value.",
      datasets: [
        { dataset: "prospective", label: "Prospective", schema: "grid", completenessKnown: true },
        { dataset: "retrospective", label: "Retrospective archive", schema: "retrospective", completenessKnown: false }
      ],
      sites: Object.keys(DEMO_SITES).sort(),
      taxa: DEMO_TAXA.map(([code, sci, common, category]) => ({ code, sci, common, category })),
      observations
    };
  }

  // public/assets/import.js
  var import_dispatch = __toESM(require_dispatch());
  var import_csv = __toESM(require_csv());
  function readText(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(String(fr.result || ""));
      fr.onerror = () => reject(new Error(
        `${file.name} could not be read. If it is on a network drive or in a cloud folder, copy it to the desktop first.`
      ));
      fr.readAsText(file);
    });
  }
  function parseRecords(text, name) {
    const head = text.slice(0, 2e3).trim();
    if (!head) throw new Error(`${name} is empty.`);
    if (head[0] === "[" || head[0] === "{") {
      let json;
      try {
        json = JSON.parse(text);
      } catch (e) {
        throw new Error(
          `${name} starts like JSON but will not parse (${e.message}). If REDCap offered "JSON" and "CSV", take the CSV \u2014 it survives a partial download.`
        );
      }
      const records2 = Array.isArray(json) ? json : Array.isArray(json.records) ? json.records : Array.isArray(json.data) ? json.data : null;
      if (!records2) {
        throw new Error(
          `${name} is JSON, but not a list of records. Export it from REDCap's Data Exports page rather than copying it out of the API playground.`
        );
      }
      return records2;
    }
    const records = (0, import_csv.parseCsv)(text);
    if (!records.length) {
      throw new Error(
        `${name} has a header but no data rows. In REDCap's export dialog, check that a date range or filter is not excluding everything.`
      );
    }
    return records;
  }
  var PROFILES = {
    grid: {
      dataset: "prospective",
      label: "Prospective (grid)",
      priority: 3,
      note: "the current weekly grid instrument"
    },
    v2: {
      dataset: "prospective",
      label: "Prospective",
      priority: 3,
      note: "the repeating daily-count design"
    },
    legacy: {
      dataset: "legacy",
      label: "Legacy seven-day",
      priority: 2,
      note: "the superseded seven-day instrument"
    },
    retrospective: {
      dataset: "retrospective",
      label: "Retrospective archive",
      priority: 1,
      note: "the historical archive"
    }
  };
  function convertOne(records, fileName, factor) {
    const schema = (0, import_dispatch.detectSchema)(records);
    const profile = PROFILES[schema];
    if (!profile) {
      throw new Error(
        `${fileName} does not look like any SAPNET instrument. Its columns are ${Object.keys(records[0] || {}).slice(0, 6).join(", ")}\u2026`
      );
    }
    const result = (0, import_dispatch.transformRecords)(records, __spreadProps(__spreadValues({}, profile), {
      schema,
      factor,
      countKind: schema === "retrospective" ? "raw" : void 0
    }));
    if (result.payload.observations.length && !result.payload.taxa.length) {
      throw new Error(
        `${fileName} was read as ${profile.note} and has ${result.payload.observations.length} sampling days in it, but not one count. The export carried the day structure without the fields holding the counts. Re-export with every instrument ticked and "raw" rather than "label" values.`
      );
    }
    if (!result.payload.observations.length) {
      throw new Error(
        `${fileName} was read as ${profile.note} and parsed cleanly, but produced no site-days. Usually this means the export left out the fields carrying the counts \u2014 re-export with all instruments selected, raw values, not labels.`
      );
    }
    return { result, schema, profile };
  }
  function importFiles(_0) {
    return __async(this, arguments, function* (files, opts = {}) {
      const factor = opts.factor == null ? 0.72 : opts.factor;
      const list = Array.from(files || []);
      if (!list.length) throw new Error("No file was chosen.");
      const converted = [];
      const problems = [];
      const accepted = [];
      for (const file of list) {
        try {
          const text = yield readText(file);
          const records = parseRecords(text, file.name);
          const { result, schema, profile } = convertOne(records, file.name, factor);
          converted.push({
            payload: result.payload,
            config: __spreadProps(__spreadValues({}, profile), { priority: profile.priority })
          });
          accepted.push({
            file: file.name,
            bytes: file.size,
            schema,
            label: profile.label,
            records: records.length,
            siteDays: result.payload.observations.length,
            sites: result.payload.sites.length,
            from: result.payload.observations[0].date,
            to: result.payload.observations[result.payload.observations.length - 1].date
          });
        } catch (e) {
          problems.push({ file: file.name, error: String(e.message || e) });
        }
      }
      if (!converted.length) {
        const err = new Error(problems.map((p) => `${p.file}: ${p.error}`).join("\n"));
        err.problems = problems;
        throw err;
      }
      const seen = /* @__PURE__ */ new Map();
      for (const a of accepted) {
        if (seen.has(a.label)) {
          problems.push({
            file: a.file,
            error: `Read as "${a.label}", the same project as ${seen.get(a.label)}. Overlapping days were taken from one file only. If these are two parts of one export, combine them in REDCap instead.`
          });
        } else seen.set(a.label, a.file);
      }
      const payload = (0, import_dispatch.mergeSources)(converted);
      delete payload._conflicts;
      payload.source = "import";
      payload.importedAt = (/* @__PURE__ */ new Date()).toISOString();
      payload.importedFiles = accepted;
      payload.importProblems = problems;
      return payload;
    });
  }
  var DB_NAME = "sapnet";
  var STORE = "imported";
  var KEY = "payload";
  function withStore(mode) {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("This browser has no IndexedDB, so an import cannot be kept."));
        return;
      }
      const open = indexedDB.open(DB_NAME, 1);
      open.onupgradeneeded = () => {
        if (!open.result.objectStoreNames.contains(STORE)) open.result.createObjectStore(STORE);
      };
      open.onerror = () => reject(open.error || new Error("IndexedDB would not open."));
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction(STORE, mode);
        resolve({ store: tx.objectStore(STORE), done: tx, db });
      };
    });
  }
  function request(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB rejected the write."));
    });
  }
  function saveImported(payload) {
    return __async(this, null, function* () {
      const { store, db } = yield withStore("readwrite");
      try {
        yield request(store.put(payload, KEY));
      } catch (e) {
        throw new Error(
          `The data is loaded and showing, but the browser would not keep it for next time (${e.message}). It will need loading again after a refresh.`
        );
      } finally {
        db.close();
      }
    });
  }
  function loadImported() {
    return __async(this, null, function* () {
      try {
        const { store, db } = yield withStore("readonly");
        try {
          return (yield request(store.get(KEY))) || null;
        } finally {
          db.close();
        }
      } catch (e) {
        return null;
      }
    });
  }
  function forgetImported() {
    return __async(this, null, function* () {
      const { store, db } = yield withStore("readwrite");
      try {
        yield request(store.delete(KEY));
      } finally {
        db.close();
      }
    });
  }

  // public/assets/charts.js
  var SANS = "Inter, Helvetica Neue, Arial, sans-serif";
  var MONO = "IBM Plex Mono, ui-monospace, Menlo, monospace";
  var DAY = 864e5;
  var CAT = {
    1: { n: "Tree pollen", c: "var(--series-1)", k: 1 },
    2: { n: "Grass pollen", c: "var(--series-2)", k: 2 },
    3: { n: "Weed pollen", c: "var(--series-3)", k: 3 },
    4: { n: "Fungal spore", c: "var(--series-4)", k: 4 },
    5: { n: "Other", c: "var(--series-5)", k: 5 },
    9: { n: "Unidentified", c: "var(--series-9)", k: 9 }
  };
  var STACK = [4, 3, 2, 1];
  function catsFor(key) {
    if (key === "all") return STACK;
    if (key === "pollen") return [3, 2, 1];
    const n = Number(key);
    return CAT[n] ? [n] : STACK;
  }
  var SEQ = [
    "var(--seq-100)",
    "var(--seq-200)",
    "var(--seq-300)",
    "var(--seq-400)",
    "var(--seq-500)",
    "var(--seq-600)",
    "var(--seq-700)"
  ];
  var TAPE_SEQ = [
    "var(--tape-1)",
    "var(--tape-2)",
    "var(--tape-3)",
    "var(--tape-4)",
    "var(--tape-5)",
    "var(--tape-6)",
    "var(--tape-7)"
  ];
  var fmt = (n, dp = 0) => n === null || n === void 0 || Number.isNaN(n) ? "\u2014" : Math.abs(n) >= 1e4 ? Math.round(n).toLocaleString("en-ZA") : Math.abs(n) >= 100 ? Math.round(n).toLocaleString("en-ZA") : n.toFixed(dp);
  var esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  var tt = (heading, rows = []) => esc([heading, ...rows.map((r) => r.join("\u2237"))].join("\xA6"));
  function catTotal(day, key, T) {
    var _a, _b;
    if (day.status === 3) return null;
    let s = 0;
    for (const code in day.counts) {
      const cat = (_b = (_a = T.get(+code)) == null ? void 0 : _a.category) != null ? _b : Math.floor(+code / 1e3);
      if (key === "all") s += day.counts[code];
      else if (key === "pollen") {
        if (cat !== 4 && cat !== 5) s += day.counts[code];
      } else if (cat === +key) s += day.counts[code];
    }
    return s;
  }
  function byCat(day, T) {
    var _a, _b;
    if (day.status === 3) return null;
    const o = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const code in day.counts) {
      const cat = (_b = (_a = T.get(+code)) == null ? void 0 : _a.category) != null ? _b : Math.floor(+code / 1e3);
      if (o[cat] !== void 0) o[cat] += day.counts[code];
    }
    return o;
  }
  function niceMax(v) {
    if (v <= 0) return 1;
    const e = Math.pow(10, Math.floor(Math.log10(v)));
    const f = v / e;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
  }
  function yAxis(max, h, pad, W, ticks = 4) {
    let s = "";
    for (let g = 0; g <= ticks; g++) {
      const y = pad.t + (h - pad.t - pad.b) * g / ticks;
      const v = max * (1 - g / ticks);
      s += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="var(--rule)" stroke-width="1"${g === ticks ? "" : ' stroke-dasharray="2 3"'}/><text x="${pad.l - 8}" y="${y + 3.5}" text-anchor="end" font-family="${MONO}" font-size="10" fill="var(--ink-3)">${fmt(v)}</text>`;
    }
    return s;
  }
  function tape(days, key, T) {
    const W = 1e3, H = 88, n = days.length;
    if (!n) return "";
    const w = W / n;
    const th = BANDS[key] || BANDS.pollen;
    const step = (v) => v < th[0] * 0.34 ? 0 : v < th[0] * 0.67 ? 1 : v < th[0] ? 2 : v < th[1] ? 3 : v < (th[1] + th[2]) / 2 ? 4 : v < th[2] ? 5 : 6;
    let s = `<defs><pattern id="lost" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="8" height="8" fill="#2a0d08"/><rect width="3" height="8" fill="var(--critical)"/></pattern></defs>`;
    days.forEach((d, i) => {
      const x = i * w;
      if (d.status === 3) {
        s += `<rect x="${x}" y="0" width="${w}" height="${H}" fill="url(#lost)" data-tt="${tt(d.date, [["No valid sample", "var(--critical)", d.reasonLabel || "reason not recorded"]])}"/>`;
      } else {
        const v = catTotal(d, key, T);
        const idx = step(v);
        s += `<rect x="${x}" y="0" width="${w}" height="${H}" fill="${TAPE_SEQ[idx]}" data-tt="${tt(d.date, [["Load", TAPE_SEQ[idx], fmt(v) + " /m\xB3"]])}"/>`;
        if (d.pendingRead) {
          s += `<rect x="${x}" y="${H - 6}" width="${w}" height="6" fill="var(--warning)"/>`;
        }
      }
      if (n <= 40) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#E8E8E4" stroke-width="1" opacity=".3"/>`;
    });
    s += `<g opacity=".4">`;
    for (let i = 0; i <= n; i += Math.max(1, Math.round(n / 26)))
      s += `<line x1="${i * w}" y1="${H - 11}" x2="${i * w}" y2="${H}" stroke="#E8E8E4" stroke-width="1"/>`;
    s += `</g>`;
    return s;
  }
  function tapeScale(key = "pollen") {
    const th = BANDS[key] || BANDS.pollen;
    return `<span>Load</span>` + TAPE_SEQ.map((c) => `<i style="background:${c};border-radius:2px;width:22px"></i>`).join("") + `<span class="muted">0 to ${fmt(th[2])}+ /m\xB3 &middot; fixed scale, comparable between views</span>`;
  }
  function stackedBars(days, T, key = "all", h = 230) {
    const cats = catsFor(key);
    const W = 1e3, pad = { l: 46, r: 8, t: 10, b: 28 }, n = days.length;
    if (!n) return "";
    const bw = (W - pad.l - pad.r) / n;
    const totals = days.map((d) => {
      const c = byCat(d, T);
      return c ? cats.reduce((a, k) => a + c[k], 0) : 0;
    });
    const max = niceMax(Math.max(1, ...totals));
    const sc = (v) => (h - pad.t - pad.b) * v / max;
    let s = yAxis(max, h, pad, W);
    days.forEach((d, i) => {
      const x = pad.l + i * bw, c = byCat(d, T);
      const bar = Math.max(2, bw - 3);
      if (!c) {
        s += `<rect x="${x + 1.5}" y="${pad.t}" width="${bar}" height="${h - pad.t - pad.b}" rx="3"
        fill="var(--critical)" opacity=".10" data-tt="${tt(d.date, [["No valid sample", "var(--critical)", d.reasonLabel || "\u2014"]])}"/>`;
        return;
      }
      const total = cats.reduce((a, k) => a + c[k], 0);
      let y = h - pad.b;
      const rows = [];
      cats.forEach((k, si) => {
        const hh = sc(c[k]);
        if (hh <= 0) return;
        y -= hh;
        const isTop = cats.slice(si + 1).every((kk) => c[kk] <= 0);
        const gap = si === 0 ? 0 : 2;
        s += `<rect x="${x + 1.5}" y="${y}" width="${bar}" height="${Math.max(0.5, hh - gap)}"
        ${isTop ? 'rx="4"' : ""} fill="${CAT[k].c}"/>`;
        rows.unshift([CAT[k].n, CAT[k].c, fmt(c[k]) + " /m\xB3"]);
      });
      rows.push(["Total", "transparent", fmt(total) + " /m\xB3"]);
      s += `<rect x="${x}" y="${pad.t}" width="${bw}" height="${h - pad.t - pad.b}" fill="transparent"
      data-tt="${tt(d.date, rows)}"/>`;
    });
    const step = Math.max(1, Math.round(n / 12));
    days.forEach((d, i) => {
      if (i % step) return;
      s += `<text x="${pad.l + i * bw + bw / 2}" y="${h - 9}" text-anchor="middle" font-family="${MONO}"
      font-size="10" fill="var(--ink-3)">${n <= 31 ? d.date.slice(8) : d.date.slice(5)}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${h}" class="hoverable">${s}</svg>`;
  }
  function lineByCat(days, T, key = "all", smooth = 3, h = 250) {
    const cats = catsFor(key);
    const W = 1e3, pad = { l: 50, r: 64, t: 12, b: 28 }, n = days.length;
    if (!n) return "";
    const series = {};
    cats.forEach((k) => series[k] = days.map((d) => {
      const c = byCat(d, T);
      return c ? c[k] : null;
    }));
    const roll = (a) => a.map((_, i) => {
      const w = a.slice(Math.max(0, i - smooth + 1), i + 1).filter((v) => v !== null);
      return w.length ? w.reduce((x, y) => x + y, 0) / w.length : null;
    });
    let peak = 0;
    cats.forEach((k) => {
      series[k] = roll(series[k]);
      series[k].forEach((v) => {
        if (v !== null && v > peak) peak = v;
      });
    });
    const max = niceMax(Math.max(1, peak));
    const X = (i) => pad.l + (W - pad.l - pad.r) * i / Math.max(1, n - 1);
    const Y = (v) => h - pad.b - (h - pad.t - pad.b) * v / max;
    let s = yAxis(max, h, pad, W);
    cats.forEach((k) => {
      let d = "", open = false;
      series[k].forEach((v, i) => {
        if (v === null) {
          open = false;
          return;
        }
        d += (open ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1) + " ";
        open = true;
      });
      s += `<path d="${d}" fill="none" stroke="${CAT[k].c}" stroke-width="2"
      stroke-linejoin="round" stroke-linecap="round"/>`;
      for (let i = series[k].length - 1; i >= 0; i--) {
        if (series[k][i] !== null) {
          s += `<text x="${X(i) + 7}" y="${Y(series[k][i]) + 3.5}" font-family="${SANS}" font-size="10.5"
          font-weight="600" fill="${CAT[k].c}">${CAT[k].n.split(" ")[0]}</text>`;
          break;
        }
      }
    });
    s += `<line class="xhair" x1="0" y1="${pad.t}" x2="0" y2="${h - pad.b}" stroke="var(--ink-3)"
    stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
    const bw = (W - pad.l - pad.r) / Math.max(1, n - 1);
    days.forEach((d, i) => {
      const rows = cats.filter((k) => series[k][i] !== null).map((k) => [CAT[k].n, CAT[k].c, fmt(series[k][i], series[k][i] < 10 ? 1 : 0) + " /m\xB3"]);
      if (d.status === 3) rows.push(["No valid sample", "var(--critical)", d.reasonLabel || "\u2014"]);
      s += `<rect x="${X(i) - bw / 2}" y="${pad.t}" width="${Math.max(2, bw)}" height="${h - pad.t - pad.b}"
      fill="transparent" data-x="${X(i).toFixed(1)}" data-tt="${tt(d.date + (smooth > 1 ? ` \xB7 ${smooth}-day mean` : ""), rows)}"/>`;
    });
    const step = Math.max(1, Math.round(n / 10));
    days.forEach((d, i) => {
      if (i % step) return;
      s += `<text x="${X(i)}" y="${h - 9}" text-anchor="middle" font-family="${MONO}" font-size="10"
      fill="var(--ink-3)">${d.date.slice(5)}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${h}" class="hoverable xh">${s}</svg>`;
  }
  function longSeries(days, T, key = "all", h = 280) {
    const cats = catsFor(key);
    const W = 1e3, pad = { l: 52, r: 10, t: 14, b: 42 };
    if (!days.length) return "";
    const buckets = /* @__PURE__ */ new Map();
    for (const d of days) {
      const key2 = d.date.slice(0, 7);
      const b = buckets.get(key2) || { key: key2, sum: { 1: 0, 2: 0, 3: 0, 4: 0 }, valid: 0, lost: 0, datasets: /* @__PURE__ */ new Set() };
      const c = byCat(d, T);
      if (c) {
        cats.forEach((k) => b.sum[k] += c[k]);
        b.valid++;
      } else b.lost++;
      b.datasets.add(d.datasetLabel || "");
      buckets.set(key2, b);
    }
    const months = [...buckets.values()].sort((a, b) => a.key.localeCompare(b.key));
    const mean = (b) => {
      const o = {};
      cats.forEach((k) => o[k] = b.valid ? b.sum[k] / b.valid : 0);
      return o;
    };
    const totals = months.map((b) => {
      const m = mean(b);
      return cats.reduce((a, k) => a + m[k], 0);
    });
    const max = niceMax(Math.max(1, ...totals));
    const n = months.length;
    const X = (i) => pad.l + (W - pad.l - pad.r) * i / Math.max(1, n - 1);
    const Y = (v) => h - pad.b - (h - pad.t - pad.b) * v / max;
    let s = yAxis(max, h, pad, W);
    const cum = months.map(() => 0);
    cats.forEach((k) => {
      const lower = cum.slice();
      months.forEach((b, i) => cum[i] += mean(b)[k]);
      let top = "", bot = "";
      months.forEach((b, i) => {
        top += (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(cum[i]).toFixed(1) + " ";
      });
      for (let i = n - 1; i >= 0; i--) bot += "L" + X(i).toFixed(1) + " " + Y(lower[i]).toFixed(1) + " ";
      s += `<path d="${top}${bot}Z" fill="${CAT[k].c}" opacity=".88"/><path d="${top}" fill="none" stroke="var(--surface-1)" stroke-width="1.5" opacity=".55"/>`;
    });
    const seenYear = /* @__PURE__ */ new Set();
    months.forEach((b, i) => {
      const y = b.key.slice(0, 4);
      if (seenYear.has(y)) return;
      seenYear.add(y);
      s += `<line x1="${X(i)}" y1="${pad.t}" x2="${X(i)}" y2="${h - pad.b}" stroke="var(--rule-strong)" stroke-width="1" opacity=".55"/><text x="${X(i) + 4}" y="${h - 26}" font-family="${MONO}" font-size="10.5" fill="var(--ink-2)" font-weight="500">${y}</text>`;
    });
    const bw = (W - pad.l - pad.r) / Math.max(1, n - 1);
    months.forEach((b, i) => {
      const m = mean(b);
      const rows = cats.map((k) => [CAT[k].n, CAT[k].c, fmt(m[k], m[k] < 10 ? 1 : 0)]).reverse();
      rows.push(["Valid days", "transparent", `${b.valid}${b.lost ? ` (+${b.lost} lost)` : ""}`]);
      s += `<rect x="${X(i) - bw / 2}" y="${pad.t}" width="${Math.max(2, bw)}" height="${h - pad.t - pad.b}"
      fill="transparent" data-x="${X(i).toFixed(1)}" data-tt="${tt(b.key + " \xB7 monthly mean /m\xB3", rows)}"/>`;
    });
    s += `<line class="xhair" x1="0" y1="${pad.t}" x2="0" y2="${h - pad.b}" stroke="var(--ink-3)"
    stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
    return `<svg viewBox="0 0 ${W} ${h}" class="hoverable xh">${s}</svg>`;
  }
  function seasonalOverlay(days, key, T, h = 300) {
    const W = 660, pad = { l: 44, r: 12, t: 12, b: 26 };
    if (!days.length) return { svg: "", legend: "" };
    const years = /* @__PURE__ */ new Map();
    for (const d of days) {
      const y = d.date.slice(0, 4);
      const doy = Math.floor((Date.parse(d.date + "T00:00:00Z") - Date.UTC(+y, 0, 0)) / DAY);
      const v = catTotal(d, key, T);
      if (v === null) continue;
      if (!years.has(y)) years.set(y, new Array(367).fill(null));
      years.get(y)[doy] = v;
    }
    const yrs = [...years.keys()].sort();
    if (!yrs.length) return { svg: "", legend: "" };
    const smooth = (arr) => arr.map((_, i) => {
      const w = arr.slice(Math.max(0, i - 7), i + 8).filter((v) => v !== null);
      return w.length >= 3 ? w.reduce((a, b) => a + b, 0) / w.length : null;
    });
    const curves = yrs.map((y) => ({ y, v: smooth(years.get(y)) }));
    const colAt = (i) => {
      const n = curves.length;
      if (i === n - 1) return "var(--series-1)";
      const step = 1 + Math.round(i / Math.max(1, n - 2) * 3);
      return `var(--seq-${step * 100})`;
    };
    let peak = 0;
    curves.forEach((c) => c.v.forEach((v) => {
      if (v !== null && v > peak) peak = v;
    }));
    const max = niceMax(Math.max(1, peak));
    const X = (d) => pad.l + (W - pad.l - pad.r) * (d - 1) / 365;
    const Y = (v) => h - pad.b - (h - pad.t - pad.b) * v / max;
    let s = "";
    for (let g = 0; g <= 4; g++) {
      const y = pad.t + (h - pad.t - pad.b) * g / 4;
      s += `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="var(--rule)" stroke-width="1"${g === 4 ? "" : ' stroke-dasharray="2 3"'}/><text x="${pad.l - 7}" y="${y + 4}" text-anchor="end" font-family="${MONO}" font-size="11" fill="var(--ink-3)">${fmt(max * (1 - g / 4))}</text>`;
    }
    curves.forEach((c, i) => {
      const latest = i === curves.length - 1;
      const col = colAt(i);
      let d = "", open = false;
      c.v.forEach((v, doy) => {
        if (v === null) {
          open = false;
          return;
        }
        d += (open ? "L" : "M") + X(doy).toFixed(1) + " " + Y(v).toFixed(1) + " ";
        open = true;
      });
      s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${latest ? 2.6 : 1.5}"
      opacity="${latest ? 1 : 0.9}" stroke-linejoin="round"/>`;
    });
    const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const DIM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let acc = 1;
    MON.forEach((m, i) => {
      s += `<text x="${X(acc + DIM[i] / 2)}" y="${h - 8}" text-anchor="middle" font-family="${SANS}"
      font-size="11" fill="var(--ink-3)">${m[0]}</text>`;
      if (i) s += `<line x1="${X(acc)}" y1="${pad.t}" x2="${X(acc)}" y2="${h - pad.b}" stroke="var(--rule)" stroke-width="1" opacity=".5"/>`;
      acc += DIM[i];
    });
    for (let doy = 1; doy <= 365; doy += 4) {
      const rows = curves.filter((c) => c.v[doy] !== null).map((c, i) => [c.y, colAt(curves.indexOf(c)), fmt(c.v[doy], c.v[doy] < 10 ? 1 : 0)]);
      if (!rows.length) continue;
      const dt = new Date(Date.UTC(2001, 0, doy));
      s += `<rect x="${X(doy) - 2}" y="${pad.t}" width="4" height="${h - pad.t - pad.b}" fill="transparent"
      data-x="${X(doy).toFixed(1)}" data-tt="${tt(`${MON[dt.getUTCMonth()]} ${dt.getUTCDate()} \xB7 15-day mean /m\xB3`, rows)}"/>`;
    }
    s += `<line class="xhair" x1="0" y1="${pad.t}" x2="0" y2="${h - pad.b}" stroke="var(--ink-3)"
    stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
    const legendHtml = `<div class="legend">` + curves.map(
      (c, i) => `<span><i class="ln" style="background:${colAt(i)};height:${i === curves.length - 1 ? 3 : 2}px"></i>${c.y}</span>`
    ).join("") + `</div>`;
    return { svg: `<svg viewBox="0 0 ${W} ${h}" class="hoverable xh">${s}</svg>`, legend: legendHtml };
  }
  function calendarYears(days, key, T) {
    if (!days.length) return "";
    const byYear = /* @__PURE__ */ new Map();
    for (const d of days) {
      const y = d.date.slice(0, 4);
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y).push(d);
    }
    const yrs = [...byYear.keys()].sort();
    const vals = days.map((d) => catTotal(d, key, T)).filter((v) => v !== null).sort((a, b) => a - b);
    const p = (q) => vals.length ? vals[Math.min(vals.length - 1, Math.floor(q * vals.length))] : 1;
    const stops = [p(0.15), p(0.35), p(0.55), p(0.72), p(0.86), p(0.95)];
    const bucket = (v) => {
      let i = 0;
      while (i < stops.length && v > stops[i]) i++;
      return i;
    };
    const W = 1e3, rowH = 17, labW = 40, h = yrs.length * rowH + 26;
    const cw = (W - labW) / 366;
    let s = "";
    yrs.forEach((y, r) => {
      const top = r * rowH;
      s += `<text x="0" y="${top + 12}" font-family="${MONO}" font-size="10.5" fill="var(--ink-2)">${y}</text>`;
      s += `<rect x="${labW}" y="${top + 2}" width="${366 * cw}" height="${rowH - 5}" rx="2"
      fill="var(--surface-2)" stroke="var(--rule)" stroke-width=".75"/>`;
      const seen = /* @__PURE__ */ new Set();
      for (const d of byYear.get(y)) {
        const doy = Math.floor((Date.parse(d.date + "T00:00:00Z") - Date.UTC(+y, 0, 0)) / DAY);
        seen.add(doy);
        const v = catTotal(d, key, T);
        const x = labW + (doy - 1) * cw;
        if (v === null) {
          s += `<rect x="${x}" y="${top + 2}" width="${Math.max(1, cw - 0.4)}" height="${rowH - 5}" rx="1.5"
          fill="var(--critical)" opacity=".45" data-tt="${tt(d.date, [["No valid sample", "var(--critical)", d.reasonLabel || "\u2014"]])}"/>`;
        } else {
          s += `<rect x="${x}" y="${top + 2}" width="${Math.max(1, cw - 0.4)}" height="${rowH - 5}" rx="1.5"
          fill="${SEQ[bucket(v)]}" data-tt="${tt(d.date, [["Load", SEQ[bucket(v)], fmt(v) + " /m\xB3"], ["Dataset", "transparent", d.datasetLabel || "\u2014"]])}"/>`;
        }
      }
    });
    const MON = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    let acc = 1;
    MON.forEach((m, i) => {
      const dim = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][i];
      s += `<text x="${labW + (acc + dim / 2 - 1) * cw}" y="${yrs.length * rowH + 14}" text-anchor="middle"
      font-family="${SANS}" font-size="10" fill="var(--ink-3)">${m}</text>`;
      acc += dim;
    });
    return `<svg viewBox="0 0 ${W} ${h}" class="hoverable">${s}</svg>`;
  }
  function sparkline(values, color, w = 90, h = 20) {
    const vals = values.filter((v) => v !== null && v !== void 0);
    if (!vals.length) return "";
    const max = Math.max(1, ...vals);
    const n = values.length;
    let d = "", open = false;
    values.forEach((v, i) => {
      if (v === null || v === void 0) {
        open = false;
        return;
      }
      const x = (w * i / Math.max(1, n - 1)).toFixed(1);
      const y = (h - 2 - (h - 4) * v / max).toFixed(1);
      d += (open ? "L" : "M") + x + " " + y + " ";
      open = true;
    });
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block">
    <path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
  }
  function taxonTable(days, T, key = "all", limit = 10, unit = "mean /m\xB3", spark = true) {
    const cats = new Set(catsFor(key));
    const valid = days.filter((d) => d.status !== 3);
    const agg = {};
    valid.forEach((d) => {
      var _a, _b;
      for (const c in d.counts) {
        const cat = (_b = (_a = T.get(+c)) == null ? void 0 : _a.category) != null ? _b : Math.floor(+c / 1e3);
        if (!cats.has(cat)) continue;
        agg[c] = (agg[c] || 0) + d.counts[c];
      }
    });
    const rows = Object.entries(agg).map(([c, sum]) => ({ c: +c, sum, mean: sum / Math.max(1, valid.length) })).sort((a, b) => b.sum - a.sum).slice(0, limit);
    if (!rows.length) return `<p class="hint">No observations in this period.</p>`;
    const total = Object.values(agg).reduce((a, b) => a + b, 0) || 1;
    return `<table><thead><tr><th>Taxon</th><th style="text-align:right">${unit}</th>
    <th style="text-align:right">peak</th>${spark ? "<th>shape</th>" : ""}<th style="width:22%">share</th></tr></thead><tbody>` + rows.map((r) => {
      const t = T.get(r.c) || { sci: String(r.c), common: "", category: Math.floor(r.c / 1e3) };
      const col = (CAT[t.category] || CAT[9]).c;
      let pk = 0, pd = "\u2014";
      valid.forEach((d) => {
        if ((d.counts[r.c] || 0) > pk) {
          pk = d.counts[r.c];
          pd = d.date;
        }
      });
      const series = spark ? valid.map((d) => d.counts[r.c] || 0) : null;
      return `<tr><td><span class="chip" style="background:${col}"></span><span class="sci">${esc(t.sci)}</span>${t.common ? ` <span class="muted">${esc(t.common)}</span>` : ""}</td>
        <td class="n">${fmt(r.mean, r.mean < 10 ? 1 : 0)}</td>
        <td class="n">${fmt(pk)}<br><span class="muted" style="font-size:10.5px">${pd.slice(0, 10)}</span></td>
        ${spark ? `<td>${sparkline(series, col)}</td>` : ""}
        <td><div class="meter"><i style="width:${(100 * r.sum / total).toFixed(1)}%;background:${col}"></i></div>
          <span class="muted" style="font-size:10.5px">${(100 * r.sum / total).toFixed(1)}%</span></td></tr>`;
    }).join("") + `</tbody></table>`;
  }
  function seasonTable(days, T, key = "all", limit = 12) {
    const cats = new Set(catsFor(key));
    const valid = days.filter((d) => d.status !== 3);
    const agg = {};
    valid.forEach((d) => {
      var _a, _b;
      for (const c in d.counts) {
        const cat = (_b = (_a = T.get(+c)) == null ? void 0 : _a.category) != null ? _b : Math.floor(+c / 1e3);
        if (!cats.has(cat)) continue;
        agg[c] = (agg[c] || 0) + d.counts[c];
      }
    });
    const rows = Object.entries(agg).map(([c, sum]) => ({ c: +c, sum })).sort((a, b) => b.sum - a.sum).slice(0, limit);
    if (!rows.length) return `<p class="hint">No observations in this period.</p>`;
    return `<table><thead><tr><th>Taxon</th><th style="text-align:right">integral</th>
    <th style="text-align:right">start</th><th style="text-align:right">peak</th>
    <th style="text-align:right">end</th><th style="text-align:right">days</th></tr></thead><tbody>` + rows.map((r) => {
      let cum = 0, st = "\u2014", en = "\u2014", pk = { v: -1, date: "\u2014" };
      valid.forEach((d) => {
        const v = d.counts[r.c] || 0;
        cum += v;
        if (st === "\u2014" && cum >= 0.025 * r.sum) st = d.date;
        if (cum <= 0.975 * r.sum) en = d.date;
        if (v > pk.v) pk = { v, date: d.date };
      });
      const dur = st !== "\u2014" && en !== "\u2014" ? Math.round((Date.parse(en) - Date.parse(st)) / DAY) + 1 : "\u2014";
      const t = T.get(r.c) || { sci: String(r.c), category: Math.floor(r.c / 1e3) };
      return `<tr><td><span class="chip" style="background:${(CAT[t.category] || CAT[9]).c}"></span>
        <span class="sci">${esc(t.sci)}</span></td>
        <td class="n">${fmt(r.sum)}</td><td class="n">${st.slice(5)}</td>
        <td class="n">${pk.date.slice(5)}</td><td class="n">${en.slice(5)}</td><td class="n">${dur}</td></tr>`;
    }).join("") + `</tbody></table>`;
  }
  function ledger(days) {
    return `<div class="ledger">` + days.map((d) => {
      const col = d.status === 3 ? d.pendingRead ? "var(--warning)" : "var(--critical)" : "var(--good)";
      const txt = d.status === 3 ? `${d.pendingRead ? "Awaiting slide read" : "No valid sample"}${d.reasonLabel ? ` \u2014 ${esc(d.reasonLabel)}` : ""}` : d.status === 2 ? `Partial, ${d.validHours} valid hours` : "Complete, 24 h";
      return `<div><span class="dot" style="background:${col}"></span><span class="dt">${d.date.slice(5)}</span><span>${txt}</span></div>`;
    }).join("") + `</div>`;
  }
  function legend(keys = STACK.slice().reverse(), line = false) {
    if (typeof keys === "string") keys = catsFor(keys).slice().reverse();
    return `<div class="legend">` + keys.map((k) => `<span><i class="${line ? "ln" : ""}" style="background:${CAT[k].c}"></i>${CAT[k].n}</span>`).join("") + `</div>`;
  }

  // public/assets/report.js
  var WEEK1_START = Date.UTC(2019, 7, 12);
  function weekNumberOf(ts) {
    return Math.floor((mondayOf(ts) - WEEK1_START) / (7 * DAY)) + 1;
  }
  function mondayOf(ts) {
    const d = new Date(ts);
    const dow = (d.getUTCDay() + 6) % 7;
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow);
  }
  var MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];
  function weekRangeLabel(startTs) {
    const a = new Date(startTs), b = new Date(startTs + 6 * DAY);
    const am = MONTHS[a.getUTCMonth()], bm = MONTHS[b.getUTCMonth()];
    const ay = a.getUTCFullYear(), by = b.getUTCFullYear();
    if (ay !== by) return `${a.getUTCDate()} ${am} ${ay}\u2013${b.getUTCDate()} ${bm} ${by}`;
    if (am !== bm) return `${a.getUTCDate()} ${am}\u2013${b.getUTCDate()} ${bm} ${by}`;
    return `${a.getUTCDate()}\u2013${b.getUTCDate()} ${bm} ${by}`;
  }
  var esc2 = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  var BAND_WORD = ["low", "moderate", "high", "very high"];
  function taxonPhrase(t) {
    if (!t) return "";
    let common = (t.common || "").trim();
    if (common && /^[A-Z][a-z]/.test(common) && !/\s[A-Z]/.test(common)) {
      common = common.charAt(0).toLowerCase() + common.slice(1);
    }
    return common ? `${common} (${t.sci})` : t.sci;
  }
  function sentenceList(items) {
    if (!items.length) return "";
    if (items.length === 1) return items[0];
    return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }
  function someOf(items, max = 3) {
    if (items.length <= max) return sentenceList(items);
    const rest = items.length - max;
    return `${items.slice(0, max).join(", ")} and ${rest} other site${rest === 1 ? "" : "s"}`;
  }
  function siteWeek(days, T) {
    const valid = days.filter((d) => d.status !== 3);
    if (!valid.length) {
      const lost2 = days.filter((d) => d.status === 3);
      return {
        valid: 0,
        total: days.length,
        lost: lost2.length,
        pendingRead: days.filter((d) => d.pendingRead).length,
        reasons: [...new Set(lost2.map((d) => d.reasonLabel).filter(Boolean))],
        means: null,
        taxa: null
      };
    }
    const sum = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const taxaSum = /* @__PURE__ */ new Map();
    for (const d of valid) {
      const c = byCat(d, T);
      if (c) for (const k of [1, 2, 3, 4]) sum[k] += c[k];
      for (const code in d.counts) {
        taxaSum.set(+code, (taxaSum.get(+code) || 0) + d.counts[code]);
      }
    }
    const means = {};
    for (const k of [1, 2, 3, 4]) means[k] = sum[k] / valid.length;
    means.pollen = means[1] + means[2] + means[3];
    const taxa = { 1: [], 2: [], 3: [], 4: [], 5: [], 9: [] };
    for (const [code, s] of taxaSum) {
      const t = T.get(code);
      const cat = t ? t.category : Math.floor(code / 1e3);
      if (!taxa[cat]) taxa[cat] = [];
      taxa[cat].push({ code, mean: s / valid.length, t });
    }
    for (const k of Object.keys(taxa)) {
      taxa[k].sort((a, b) => (a.t ? a.t.sci : "").localeCompare(b.t ? b.t.sci : ""));
    }
    const lost = days.filter((d) => d.status === 3);
    return {
      valid: valid.length,
      total: days.length,
      lost: lost.length,
      pendingRead: days.filter((d) => d.pendingRead).length,
      reasons: [...new Set(lost.map((d) => d.reasonLabel).filter(Boolean))],
      means,
      taxa
    };
  }
  function siteParagraph(w) {
    if (!w.means) {
      return "No valid sample this week" + (w.reasons.length ? ` (${w.reasons.join("; ").toLowerCase()})` : "") + ".";
    }
    const parts = [];
    const band = (k) => BAND_WORD[bandOf(w.means[k], String(k))];
    const trees = w.taxa[1] || [];
    if (trees.length) {
      const sorted = [...trees].sort((a, b) => b.mean - a.mean);
      const totalT = trees.reduce((a, b) => a + b.mean, 0);
      const dominant = sorted.length > 1 && sorted[0].mean >= 0.4 * totalT && sorted[0].mean > 2 * sorted[1].mean ? sorted[0] : null;
      if (dominant) {
        const others = trees.filter((x) => x.code !== dominant.code).map((x) => taxonPhrase(x.t));
        parts.push(`Tree concentrations were ${band(1)}, dominated by ${taxonPhrase(dominant.t)}` + (others.length ? `, and also included ${sentenceList(others)}.` : "."));
      } else {
        parts.push(`Tree concentrations were ${band(1)} and included ${sentenceList(trees.map((x) => taxonPhrase(x.t)))}.`);
      }
    } else {
      parts.push(`Tree concentrations were ${band(1)}.`);
    }
    const grass = w.taxa[2] || [];
    const namedGrass = grass.filter((x) => x.t && x.t.sci !== "Poaceae");
    parts.push(namedGrass.length ? `Grasses were ${band(2)} and included ${sentenceList(namedGrass.map((x) => taxonPhrase(x.t)))}.` : `Grasses were ${band(2)}.`);
    const weeds = w.taxa[3] || [];
    parts.push(weeds.length ? `Weeds were ${band(3)} and included ${sentenceList(weeds.map((x) => taxonPhrase(x.t)))}.` : `Weeds were ${band(3)}.`);
    const other = (w.taxa[5] || []).filter((x) => x.t);
    if (other.length) {
      parts.push(`${sentenceList(other.map((x) => taxonPhrase(x.t)))} were also seen.`);
    }
    parts.push(`Moulds were ${band(4)}.`);
    if (w.lost) {
      parts.push(`${w.lost} of ${w.total} days had no valid sample` + (w.reasons.length ? ` (${w.reasons.join("; ").toLowerCase()})` : "") + `, so means are over the ${w.valid} day${w.valid === 1 ? " that was" : "s that were"} counted.`);
    }
    return parts.join(" ");
  }
  function summaryParagraph(rows) {
    const withData = rows.filter((r) => r.w.means);
    if (!withData.length) return "No site recorded a valid sample this week.";
    const sentences = [];
    const high = (k) => withData.filter((r) => bandOf(r.w.means[k], String(k)) >= 2).sort((a, b) => b.w.means[k] - a.w.means[k]);
    const hiTrees = high(1);
    if (hiTrees.length) {
      sentences.push(`Tree pollen was high or above at ${someOf(hiTrees.map((r) => r.site))}, peaking at ${fmt(hiTrees[0].w.means[1])} grains/m\xB3 in ${hiTrees[0].site}.`);
    }
    const treeTotals = /* @__PURE__ */ new Map();
    for (const r of withData) {
      for (const x of r.w.taxa[1] || []) {
        if (!x.t) continue;
        const prev = treeTotals.get(x.t.sci);
        treeTotals.set(x.t.sci, { t: x.t, sum: (prev ? prev.sum : 0) + x.mean });
      }
    }
    const topTree = [...treeTotals.values()].sort((a, b) => b.sum - a.sum)[0];
    if (topTree) {
      const phrase = taxonPhrase(topTree.t);
      sentences.push(`${phrase.charAt(0).toUpperCase()}${phrase.slice(1)} was the most abundant tree across the network.`);
    }
    const hiGrass = high(2), hiWeed = high(3), hiMould = high(4);
    if (hiGrass.length) sentences.push(`Grasses reached ${BAND_WORD[bandOf(hiGrass[0].w.means[2], "2")]} levels at ${someOf(hiGrass.map((r) => r.site))}.`);
    if (hiWeed.length) sentences.push(`A weed peak was seen at ${someOf(hiWeed.map((r) => r.site))}.`);
    if (hiMould.length) sentences.push(`Moulds were ${BAND_WORD[bandOf(hiMould[0].w.means[4], "4")]} at ${someOf(hiMould.map((r) => r.site))}.`);
    if (sentences.length <= 1) {
      sentences.push("Concentrations were low to moderate across the rest of the network.");
    }
    return sentences.join(" ");
  }
  function bandCell(value, key) {
    if (value === null) return '<td class="n muted">\u2014</td>';
    const b = bandOf(value, key);
    return `<td class="n"><span class="rb rb${b}" title="${BANDNAME[b]}"></span>${fmt(value)}</td>`;
  }
  function reportTable(rows) {
    return `<table class="report-table"><thead><tr>
      <th>Sampling site</th>
      <th style="text-align:right">Overall pollen<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Tree<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Grass<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Weed<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Overall mould<br><span class="sub">daily mean</span></th>
      <th style="text-align:right">Days</th>
    </tr></thead><tbody>` + rows.map((r) => {
      const w = r.w;
      if (!w.means) {
        return `<tr><td>${esc2(r.site)}</td><td class="n muted" colspan="5">No valid sample</td><td class="n muted">0/${w.total}</td></tr>`;
      }
      return `<tr><td>${esc2(r.site)}</td>` + bandCell(w.means.pollen, "pollen") + bandCell(w.means[1], "1") + bandCell(w.means[2], "2") + bandCell(w.means[3], "3") + bandCell(w.means[4], "4") + `<td class="n${w.valid < w.total ? " warnnum" : ""}">${w.valid}/${w.total}</td></tr>`;
    }).join("") + `</tbody></table>`;
  }
  function referenceTable() {
    return `<table class="ref-table"><thead><tr><th></th><th>Low</th><th>Moderate</th><th>High</th></tr></thead><tbody>` + REFERENCE_RANGES.map(
      (r) => `<tr><td><b>${r.label}</b></td><td class="n">${r.low}</td><td class="n">${r.moderate}</td><td class="n">${r.high}</td></tr>`
    ).join("") + `</tbody></table><p class="unit">Unit: particles per cubic metre of air.</p>`;
  }
  function renderReport(rows, weekNo, startTs, notes = {}) {
    const summary = notes.summary !== void 0 ? notes.summary : summaryParagraph(rows);
    const sites = rows.map((r) => {
      const drafted = siteParagraph(r.w);
      const text = notes[r.site] !== void 0 ? notes[r.site] : drafted;
      const edited = notes[r.site] !== void 0 && notes[r.site] !== drafted;
      return `<section class="rsite">
      <h3>${esc2(r.site)}${edited ? '<span class="edited" title="Edited by hand">edited</span>' : ""}</h3>
      <p class="rtext" contenteditable="true" spellcheck="true"
         data-site="${esc2(r.site)}">${esc2(text)}</p>
    </section>`;
    }).join("");
    return `
  <article class="report">
    <header class="rhead">
      <div>
        <div class="rweek">Week ${weekNo}</div>
        <div class="rdate">${weekRangeLabel(startTs)}</div>
      </div>
      <div class="rbrand">SAPNET<span>.</span><br><span class="rsub">Pollen and spore report</span></div>
    </header>

    <section class="rsummary">
      <h3>Summary</h3>
      <p class="rtext" contenteditable="true" spellcheck="true" data-site="summary">${esc2(summary)}</p>
    </section>

    ${sites}

    <section class="rtablewrap">
      <h3>Daily means by site</h3>
      ${reportTable(rows)}
    </section>

    <section class="rrefwrap">
      <h3>Reference range</h3>
      ${referenceTable()}
    </section>
  </article>`;
  }

  // public/assets/app.js
  var DB = null;
  var state = {
    site: null,
    period: "report",
    key: "pollen",
    dataset: "all",
    anchor: /* @__PURE__ */ new Date(),
    theme: null
  };
  var REPORT_ORDER = [
    "Cape Town",
    "JHB Central",
    "Pretoria",
    "Bloemfontein",
    "Kimberley",
    "Durban",
    "Gqeberha",
    "George",
    "Potchefstroom"
  ];
  var NOTES_KEY = "sapnet-report-notes";
  function allNotes() {
    try {
      return JSON.parse(localStorage.getItem(NOTES_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }
  function notesFor(weekNo) {
    return allNotes()["w" + weekNo] || {};
  }
  function saveNote(weekNo, key, text) {
    try {
      const all = allNotes();
      const w = all["w" + weekNo] || (all["w" + weekNo] = {});
      w[key] = text;
      localStorage.setItem(NOTES_KEY, JSON.stringify(all));
      return true;
    } catch (e) {
      return false;
    }
  }
  var $ = (id) => document.getElementById(id);
  function applyTheme(t) {
    state.theme = t;
    if (t) document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    const btn = $("theme");
    if (btn) {
      const dark = t === "dark";
      btn.textContent = dark ? "\u2600" : "\u263E";
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
    try {
      if (t) localStorage.setItem("sapnet-theme", t);
      else localStorage.removeItem("sapnet-theme");
    } catch (e) {
    }
  }
  function initTooltip() {
    const tip = $("tip");
    let raf = null;
    document.addEventListener("mousemove", (e) => {
      const el = e.target.closest ? e.target.closest("[data-tt]") : null;
      if (!el) {
        tip.style.opacity = "0";
        document.querySelectorAll("svg .xhair").forEach((l) => l.setAttribute("opacity", "0"));
        return;
      }
      const parts = el.getAttribute("data-tt").split("\xA6");
      const head = parts.shift();
      tip.innerHTML = `<div class="tt-h">${head}</div>` + parts.map((p) => {
        const [label, color, value] = p.split("\u2237");
        return `<div class="tt-r"><span class="tt-l">${color && color !== "transparent" ? `<i style="background:${color}"></i>` : '<i style="background:transparent"></i>'}${label}</span><b>${value != null ? value : ""}</b></div>`;
      }).join("");
      tip.style.opacity = "1";
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = tip.getBoundingClientRect();
        let x = e.clientX + 14, y = e.clientY + 14;
        if (x + r.width > window.innerWidth - 8) x = e.clientX - r.width - 14;
        if (y + r.height > window.innerHeight - 8) y = e.clientY - r.height - 14;
        tip.style.left = Math.max(8, x) + "px";
        tip.style.top = Math.max(8, y) + "px";
      });
      const svg = el.closest("svg.xh");
      if (svg) {
        const line = svg.querySelector(".xhair");
        const dx = el.getAttribute("data-x");
        if (line && dx) {
          line.setAttribute("x1", dx);
          line.setAttribute("x2", dx);
          line.setAttribute("opacity", "1");
        }
      }
    }, { passive: true });
    document.addEventListener("mouseleave", () => {
      tip.style.opacity = "0";
    }, true);
    document.addEventListener("scroll", () => {
      tip.style.opacity = "0";
    }, { passive: true });
  }
  function allDays() {
    let a = DB.bySite.get(state.site) || [];
    if (state.dataset !== "all") a = a.filter((d) => (d.dataset || "primary") === state.dataset);
    return a;
  }
  function windowDays() {
    const a = state.anchor, y = a.getUTCFullYear(), all = allDays();
    let from, to, label;
    if (state.period === "report") {
      const startTs = mondayOf(a.getTime());
      from = new Date(startTs);
      to = new Date(startTs + 6 * DAY);
      label = `Week ${weekNumberOf(startTs)} \xB7 ${weekRangeLabel(startTs)}`;
      return { from, to, label, days: all.filter((d) => d.ts >= startTs && d.ts <= startTs + 6 * DAY) };
    }
    if (state.period === "overview") {
      if (!all.length) return { from: a, to: a, label: "Full record", days: [] };
      from = new Date(all[0].ts);
      to = new Date(all[all.length - 1].ts);
      label = `${all[0].date.slice(0, 4)} \u2013 ${all[all.length - 1].date.slice(0, 4)}`;
      return { from, to, label, days: all };
    }
    if (state.period === "week") {
      const dow = (a.getUTCDay() + 6) % 7;
      from = new Date(Date.UTC(y, a.getUTCMonth(), a.getUTCDate() - dow));
      to = new Date(from.getTime() + 6 * DAY);
      label = `${from.toUTCString().slice(5, 11)} \u2013 ${to.toUTCString().slice(5, 16)}`;
    } else if (state.period === "month") {
      from = new Date(Date.UTC(y, a.getUTCMonth(), 1));
      to = new Date(Date.UTC(y, a.getUTCMonth() + 1, 0));
      label = from.toLocaleString("en-ZA", { month: "long", year: "numeric", timeZone: "UTC" });
    } else if (state.period === "quarter") {
      const q = Math.floor(a.getUTCMonth() / 3);
      from = new Date(Date.UTC(y, q * 3, 1));
      to = new Date(Date.UTC(y, q * 3 + 3, 0));
      label = `Q${q + 1} ${y}`;
    } else {
      from = new Date(Date.UTC(y, 0, 1));
      to = new Date(Date.UTC(y, 11, 31));
      label = String(y);
    }
    return { from, to, label, days: all.filter((d) => d.ts >= from.getTime() && d.ts <= to.getTime()) };
  }
  function span(site) {
    const arrs = site ? [DB.bySite.get(site) || []] : [...DB.bySite.values()];
    let lo = null, hi = null;
    for (const arr of arrs) for (const o of arr) {
      if (state.dataset !== "all" && (o.dataset || "primary") !== state.dataset) continue;
      if (lo === null || o.ts < lo) lo = o.ts;
      if (hi === null || o.ts > hi) hi = o.ts;
    }
    return { lo, hi };
  }
  function completenessKnownFor(days) {
    const unknown = new Set((DB.datasets || []).filter((d) => d.completenessKnown === false).map((d) => d.dataset));
    return !days.length || !days.every((d) => unknown.has(d.dataset));
  }
  function tiles(days, key) {
    const T = DB.taxaByCode;
    const valid = days.filter((d) => d.status !== 3);
    const vals = valid.map((d) => catTotal(d, key, T));
    const mean = vals.reduce((a, b2) => a + b2, 0) / Math.max(1, vals.length);
    const peak = vals.length ? Math.max(...vals) : 0;
    const peakDay = valid[vals.indexOf(peak)];
    const hi = vals.filter((v) => bandOf(v, key) >= 2).length;
    const spMean = valid.map((d) => catTotal(d, "4", T)).reduce((a, b2) => a + b2, 0) / Math.max(1, valid.length);
    const comp = 100 * valid.length / Math.max(1, days.length);
    const pending = days.filter((d) => d.pendingRead).length;
    const known = completenessKnownFor(days);
    const b = bandOf(mean, key), pb = bandOf(peak, key);
    $("tiles").innerHTML = `
    <div class="tile"><div class="k">Mean daily load</div><div class="v">${fmt(mean)}</div>
      <div class="u"><span class="pill b${b}">${BANDNAME[b]}</span> particles/m\xB3</div></div>
    <div class="tile"><div class="k">Peak day</div><div class="v">${fmt(peak)}</div>
      <div class="u">${peakDay ? peakDay.date : "\u2014"} <span class="pill b${pb}">${BANDNAME[pb]}</span></div></div>
    <div class="tile"><div class="k">Days high or above</div><div class="v">${hi}</div>
      <div class="u">of ${valid.length.toLocaleString("en-ZA")} valid days</div></div>
    <div class="tile"><div class="k">Mean fungal spores</div><div class="v">${fmt(spMean)}</div>
      <div class="u">spores/m\xB3</div></div>
    ${known ? `<div class="tile${comp < 90 ? " alert" : ""}"><div class="k">Data completeness</div>
          <div class="v">${comp.toFixed(0)}%</div>
          <div class="u">${days.length - valid.length} lost${pending ? ` \xB7 ${pending} awaiting read` : ""}</div></div>` : `<div class="tile"><div class="k">Data completeness</div>
          <div class="v sm">not recorded</div>
          <div class="u">${days.length.toLocaleString("en-ZA")} days held in the archive</div></div>`}`;
  }
  function siteCompare(from, to, key) {
    const T = DB.taxaByCode;
    const rows = DB.sites.map((s) => {
      let all = (DB.bySite.get(s) || []).filter((x) => x.ts >= from.getTime() && x.ts <= to.getTime());
      if (state.dataset !== "all") all = all.filter((x) => (x.dataset || "primary") === state.dataset);
      const valid = all.filter((x) => x.status !== 3);
      return {
        s,
        m: valid.reduce((a, b) => a + catTotal(b, key, T), 0) / Math.max(1, valid.length),
        comp: 100 * valid.length / Math.max(1, all.length),
        n: all.length
      };
    }).filter((r) => r.n).sort((a, b) => b.m - a.m);
    if (!rows.length) return `<p class="hint">No sites with data in this period.</p>`;
    const max = Math.max(1, ...rows.map((r) => r.m));
    return `<table><thead><tr><th>Site</th><th style="text-align:right">mean /m\xB3</th>
    <th style="width:38%"></th><th style="text-align:right">complete</th></tr></thead><tbody>` + rows.map((r) => `<tr${r.s === state.site ? ' style="font-weight:600"' : ""}><td>${r.s}</td>
      <td class="n">${fmt(r.m)}</td>
      <td><div class="meter"><i style="width:${(100 * r.m / max).toFixed(1)}%;background:${r.s === state.site ? "var(--seq-500)" : "var(--rule-strong)"}"></i></div></td>
      <td class="n" style="color:${r.comp < 90 ? "var(--critical)" : "var(--ink-3)"}">${r.comp.toFixed(0)}%</td></tr>`).join("") + `</tbody></table>`;
  }
  function bandBreakdown(days, key) {
    const T = DB.taxaByCode;
    const valid = days.filter((d) => d.status !== 3);
    const c = [0, 0, 0, 0];
    valid.forEach((d) => c[bandOf(catTotal(d, key, T), key)]++);
    const tot = Math.max(1, valid.length);
    return `<table><tbody>` + c.map((n, i) => `<tr><td><span class="pill b${i}">${BANDNAME[i]}</span></td><td class="n">${n} d</td>
     <td><div class="meter"><i style="width:${(100 * n / tot).toFixed(1)}%;background:${["var(--good)", "var(--warning)", "var(--serious)", "var(--critical)"][i]}"></i></div></td>
     <td class="n">${(100 * n / tot).toFixed(0)}%</td></tr>`).join("") + `</tbody></table>`;
  }
  function yearTable() {
    const T = DB.taxaByCode;
    const all = allDays();
    const years = [...new Set(all.map((d) => d.date.slice(0, 4)))].sort();
    if (!years.length) return "";
    const rows = years.map((y) => {
      const d = all.filter((x) => x.date.startsWith(y));
      const valid = d.filter((x) => x.status !== 3);
      return {
        y,
        sum: valid.reduce((a, b) => a + catTotal(b, state.key, T), 0),
        mean: valid.reduce((a, b) => a + catTotal(b, state.key, T), 0) / Math.max(1, valid.length),
        comp: 100 * valid.length / Math.max(1, d.length),
        n: d.length,
        ds: [...new Set(d.map((x) => x.datasetLabel))].join(", ")
      };
    });
    const max = Math.max(1, ...rows.map((r) => r.sum));
    return `<table><thead><tr><th>Year</th><th style="text-align:right">integral</th><th style="width:26%"></th>
    <th style="text-align:right">mean</th><th style="text-align:right">days held</th>
    <th style="text-align:right">of year</th></tr></thead><tbody>` + rows.map((r) => {
      const yearDays = +r.y % 4 === 0 ? 366 : 365;
      const thisYear = r.y === String((/* @__PURE__ */ new Date()).getUTCFullYear());
      const elapsed = thisYear ? Math.ceil((Date.now() - Date.UTC(+r.y, 0, 1)) / 864e5) : yearDays;
      const cov = 100 * r.n / Math.max(1, elapsed);
      return `<tr><td>${r.y}${thisYear ? ' <span class="muted">to date</span>' : ""}</td>
      <td class="n">${fmt(r.sum)}</td>
      <td><div class="meter"><i style="width:${(100 * r.sum / max).toFixed(1)}%;background:var(--seq-500)"></i></div></td>
      <td class="n">${fmt(r.mean)}</td><td class="n">${r.n}</td>
      <td class="n" style="color:${cov < 85 ? "var(--serious)" : "var(--ink-3)"}">${cov.toFixed(0)}%</td></tr>`;
    }).join("") + `</tbody></table>`;
  }
  function joinNotice(days) {
    const el = $("joinWarn");
    const sets = [...new Set(days.map((d) => d.datasetLabel).filter(Boolean))];
    const methods = [...new Set(days.map((d) => d.methodVersion).filter(Boolean))];
    const unknown = new Set((DB.datasets || []).filter((d) => d.completenessKnown === false).map((d) => d.label));
    if (sets.length < 2 && methods.length < 2 && !sets.some((l) => unknown.has(l))) {
      el.hidden = true;
      return;
    }
    const parts = [];
    if (sets.some((l) => unknown.has(l))) {
      parts.push(`Completeness cannot be computed for ${sets.filter((l) => unknown.has(l)).map((l) => `<b>${l}</b>`).join(" and ")}: days absent from the archive are unknown rather than lost.`);
    }
    if (sets.length > 1) {
      const firstOf = (l) => days.find((d) => d.datasetLabel === l).date;
      parts.push(`This view spans ${sets.length} datasets (${sets.map((l) => `<b>${l}</b> from ${firstOf(l)}`).join(", ")}).`);
    }
    if (methods.length > 1) parts.push(`It also spans ${methods.length} counting methods.`);
    parts.push("A change in level at the join may be methodological rather than real.");
    el.innerHTML = parts.join(" ");
    el.className = "callout warn";
    el.hidden = false;
  }
  function render() {
    const T = DB.taxaByCode;
    const { from, to, label, days } = windowDays();
    $("periodLbl").textContent = label;
    const j = $("jump");
    if (j) j.value = from.toISOString().slice(0, 10);
    const isReport = state.period === "report";
    const overview = state.period === "overview";
    const doc = $("reportDoc");
    if (doc) doc.hidden = !isReport;
    if (isReport) {
      renderReportView(from.getTime());
      return;
    }
    $("navgroup").querySelectorAll(".step").forEach((b) => b.hidden = overview);
    joinNotice(days);
    if (!days.length) {
      $("tiles").innerHTML = "";
      $("tapewrap").hidden = true;
      const { lo, hi } = span(state.site);
      if (lo === null) {
        $("views").innerHTML = `<div class="empty"><p>No data for <b>${state.site}</b>${state.dataset !== "all" ? " in this dataset" : ""}.</p></div>`;
      } else {
        const loS = new Date(lo).toISOString().slice(0, 10), hiS = new Date(hi).toISOString().slice(0, 10);
        $("views").innerHTML = `<div class="empty">
        <p>No sampling recorded for <b>${state.site}</b> in ${label}.<br>
        Available for this site: <b>${loS}</b> to <b>${hiS}</b>.</p>
        <button class="btn" data-goto="${loS}">Go to ${loS.slice(0, 4)}</button>
        <button class="btn" data-goto="${hiS}">Go to ${hiS.slice(0, 4)}</button></div>`;
        $("views").querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => {
          state.anchor = /* @__PURE__ */ new Date(b.dataset.goto + "T00:00:00Z");
          render();
        });
      }
      return;
    }
    tiles(days, state.key);
    const showTape = !overview && days.length <= 400;
    $("tapewrap").hidden = !showTape;
    if (showTape) {
      $("tapeSvg").innerHTML = tape(days, state.key, T);
      const miss = days.filter((d) => d.status === 3).length;
      const pend = days.filter((d) => d.pendingRead).length;
      $("tapeMeta").textContent = `${days.length} day segments \xB7 ${days.length - miss} valid \xB7 ${miss} lost${pend ? ` \xB7 ${pend} awaiting read` : ""}`;
      $("tapeScale").innerHTML = tapeScale(state.key);
    }
    const V = $("views");
    if (overview) {
      const yearsN = new Set(days.map((d) => d.date.slice(0, 4))).size;
      V.innerHTML = `
    <div class="panel">
      <header><div><h3>The whole record</h3>
        <p class="hint">Monthly mean concentration by category across every year held for ${state.site},
        stacked. Each month averages its valid days only, so an outage lowers confidence rather than the value.</p></div></header>
      ${longSeries(days, T, state.key)}${legend(state.key)}
    </div>

    <div class="grid g32">
      <div class="panel">
        <header><div><h3>Season shape, year on year</h3>
          <p class="hint">Every year overlaid on a common calendar, 15-day rolling mean. This is where a season
          arriving early or running long becomes visible; the most recent year is drawn heaviest.</p></div></header>
        ${(() => {
        const o = seasonalOverlay(days, state.key, T);
        return o.svg + o.legend;
      })()}
      </div>
      <div class="panel">
        <header><div><h3>Year by year</h3>
          <p class="hint">Annual integral for the selected load, with the project each year came from.</p></div></header>
        ${yearTable()}
      </div>
    </div>

    <div class="panel">
      <header><div><h3>Every day, ${yearsN} years</h3>
        <p class="hint">One cell per day. Grey is a day with no record at all, red a day recorded as lost \u2014
        the difference matters, and the pattern shows whether outages are random or structural.</p></div></header>
      ${calendarYears(days, state.key, T)}
      <div class="legend"><span><i style="background:var(--surface-2);border:1px solid var(--rule)"></i>no record</span>
        <span><i style="background:var(--critical);opacity:.45"></i>recorded as lost</span>
        <span style="gap:3px">${tapeScale()}</span></div>
    </div>

    <div class="grid g2">
      <div class="panel">
        <header><div><h3>Taxa across the record</h3>
          <p class="hint">Ranked by total contribution. The shape column is each taxon's own series over the whole period.</p></div></header>
        ${taxonTable(days, T, state.key, 14, "mean /m\xB3")}
      </div>
      <div class="panel">
        <header><div><h3>Network, whole record</h3>
          <p class="hint">Every site over the same span, with completeness alongside each mean.</p></div></header>
        ${siteCompare(from, to, state.key)}
        <h3 style="margin:22px 0 10px;font-size:15px">Days by risk band</h3>
        ${bandBreakdown(days, state.key)}
      </div>
    </div>`;
    } else if (state.period === "week") {
      V.innerHTML = `
    <div class="grid g32">
      <div class="panel"><header><div><h3>Daily load by category</h3>
        <p class="hint">Stacked concentrations for each day of the drum rotation. A pale red column is a lost day, not a zero.</p></div></header>
        ${stackedBars(days, T, state.key)}${legend(state.key)}</div>
      <div class="panel"><header><div><h3>Day ledger</h3>
        <p class="hint">Coded status for every day, feeding the completeness figure above.</p></div></header>
        ${ledger(days)}</div>
    </div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Taxa this week</h3>
        <p class="hint">Ranked by contribution to the week's total.</p></div></header>${taxonTable(days, T, state.key, 10)}</div>
      <div class="panel"><header><div><h3>All sites, this week</h3>
        <p class="hint">The same window across the network.</p></div></header>${siteCompare(from, to, state.key)}</div>
    </div>`;
    } else if (state.period === "month") {
      V.innerHTML = `
    <div class="panel"><header><div><h3>Daily concentration through the month</h3>
      <p class="hint">Three-day rolling mean per category. Lines break at lost days rather than bridging them.</p></div></header>
      ${lineByCat(days, T, state.key, 3)}${legend(state.key, true)}</div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Taxa this month</h3>
        <p class="hint">Monthly mean over valid days only, so an outage does not depress the average.</p></div></header>
        ${taxonTable(days, T, state.key, 12, "monthly mean /m\xB3")}</div>
      <div class="panel"><header><div><h3>Network comparison</h3>
        <p class="hint">Monthly means across all sites.</p></div></header>${siteCompare(from, to, state.key)}
        <h3 style="margin:22px 0 10px;font-size:15px">Days by risk band</h3>${bandBreakdown(days, state.key)}</div>
    </div>`;
    } else if (state.period === "quarter") {
      V.innerHTML = `
    <div class="panel"><header><div><h3>Quarter at daily resolution</h3>
      <p class="hint">Seven-day rolling mean per category \u2014 the shape of the season rather than day-to-day weather noise.</p></div></header>
      ${lineByCat(days, T, state.key, 7, 270)}${legend(state.key, true)}</div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Quarterly taxon integrals</h3>
        <p class="hint">Sum of daily concentrations, the standard measure of seasonal exposure.</p></div></header>
        ${taxonTable(days, T, state.key, 12, "quarterly mean /m\xB3")}</div>
      <div class="panel"><header><div><h3>Network comparison</h3>
        <p class="hint">Quarterly means, reporting site highlighted.</p></div></header>${siteCompare(from, to, state.key)}
        <h3 style="margin:22px 0 10px;font-size:15px">Days by risk band</h3>${bandBreakdown(days, state.key)}</div>
    </div>`;
    } else {
      V.innerHTML = `
    <div class="panel"><header><div><h3>The year, day by day</h3>
      <p class="hint">One cell per day. Grey is no record, red a recorded loss.</p></div></header>
      ${calendarYears(days, state.key, T)}</div>
    <div class="panel"><header><div><h3>Season descriptors by taxon</h3>
      <p class="hint">Main pollen season by the 95% cumulative method: start at 2.5% of the annual integral,
      end at 97.5%. Integrals are only comparable between years when completeness is, so both are reported together.</p></div></header>
      ${seasonTable(days, T, state.key)}</div>
    <div class="grid g2">
      <div class="panel"><header><div><h3>Year on year</h3>
        <p class="hint">Annual integral for this site across the available record.</p></div></header>${yearTable()}</div>
      <div class="panel"><header><div><h3>Network annual means</h3>
        <p class="hint">Completeness is reported next to every number, never separately from it.</p></div></header>
        ${siteCompare(from, to, state.key)}</div>
    </div>`;
    }
  }
  function renderReportView(startTs) {
    const T = DB.taxaByCode;
    const weekNo = weekNumberOf(startTs);
    const endTs = startTs + 6 * DAY;
    const known = new Set(DB.sites);
    const order = [
      ...REPORT_ORDER.filter((s) => known.has(s)),
      ...DB.sites.filter((s) => !REPORT_ORDER.includes(s))
    ];
    const rows = order.map((site) => {
      let days = (DB.bySite.get(site) || []).filter((d) => d.ts >= startTs && d.ts <= endTs);
      if (state.dataset !== "all") days = days.filter((d) => (d.dataset || "primary") === state.dataset);
      return { site, w: siteWeek(days, T) };
    });
    $("tapewrap").hidden = true;
    $("tiles").innerHTML = "";
    joinNotice(rows.flatMap((r) => (DB.bySite.get(r.site) || []).filter((d) => d.ts >= startTs && d.ts <= endTs)));
    const withData = rows.filter((r) => r.w.means).length;
    if (!withData) {
      const { lo, hi } = span(null);
      $("views").innerHTML = `<div class="empty">
      <p>No site recorded a sample in <b>week ${weekNo}</b> (${weekRangeLabel(startTs)}).</p>
      ${lo === null ? "" : `<p class="muted">Data available ${new Date(lo).toISOString().slice(0, 10)}
        to ${new Date(hi).toISOString().slice(0, 10)}.</p>
        <button class="btn" data-goto="${new Date(hi).toISOString().slice(0, 10)}">Go to the latest week</button>`}
    </div>`;
      const b = $("views").querySelector("[data-goto]");
      if (b) b.onclick = () => {
        state.anchor = /* @__PURE__ */ new Date(b.dataset.goto + "T00:00:00Z");
        render();
      };
      return;
    }
    $("views").innerHTML = renderReport(rows, weekNo, startTs, notesFor(weekNo));
    $("views").querySelectorAll(".rtext[contenteditable]").forEach((el) => {
      el.addEventListener("blur", () => {
        const key = el.dataset.site;
        const text = el.textContent.trim();
        const row = rows.find((r) => r.site === key);
        const drafted = key === "summary" ? summaryParagraph(rows) : siteParagraph(row.w);
        if (text === drafted) return;
        if (!saveNote(weekNo, key, text)) {
          console.warn("Could not save the edit; this browser blocks local storage.");
        }
      });
    });
  }
  function fillInChunkedSources() {
    return __async(this, null, function* () {
      const pending = (DB.partialSources || []).filter((s) => s.chunkable && s.key);
      if (!pending.length) return;
      const note = $("srcNote");
      const base = note ? note.textContent : "";
      for (const src of pending) {
        try {
          const { payload, chunks, failed } = yield loadChunked(src.key, (done, total) => {
            if (note) {
              note.textContent = `${base} \xB7 loading ${src.label || src.key}: ${done} of ${total}`;
            }
          });
          const merged = mergeIntoDB(payload);
          DB = yield indexPayload(merged);
          DB.partialSources = (DB.partialSources || []).filter((s) => s.key !== src.key);
          if (failed) {
            DB.chunkWarning = `${failed} of ${chunks} pieces of ${src.label || src.key} did not load, so its history has gaps. Refresh to try those pieces again.`;
          }
          restateAfterImport({ keepView: true });
          if (note) note.textContent = base;
        } catch (e) {
          console.warn(`Could not load ${src.key} in chunks:`, e);
          if (note) note.textContent = base;
          const w = $("srcWarn");
          if (w) {
            w.hidden = false;
            w.className = "callout warn";
            w.innerHTML = `<b>${esc3(src.label || src.key)} could not be loaded.</b> Reading it in pieces failed: <code>${esc3(e.message || e)}</code>`;
          }
        }
      }
    });
  }
  function mergeIntoDB(incoming) {
    var _a, _b;
    const byKey = /* @__PURE__ */ new Map();
    for (const o of incoming.observations) byKey.set(`${o.site}|${o.date}`, o);
    for (const arr of DB.bySite.values()) {
      for (const o of arr) byKey.set(`${o.site}|${o.date}`, o);
    }
    const taxa = /* @__PURE__ */ new Map();
    for (const t of [...incoming.taxa || [], ...DB.taxa || []]) {
      if (!taxa.has(Number(t.code))) taxa.set(Number(t.code), t);
    }
    const datasets = [...DB.datasets || []];
    for (const d of incoming.datasets || []) {
      if (!datasets.some((x) => x.dataset === d.dataset)) datasets.push(d);
    }
    const observations = [...byKey.values()].sort((a, b) => a.site.localeCompare(b.site) || a.date.localeCompare(b.date));
    return {
      source: "redcap",
      schema: "mixed",
      generatedAt: DB.generatedAt || (/* @__PURE__ */ new Date()).toISOString(),
      conversionFactor: (_b = (_a = DB.conversionFactor) != null ? _a : incoming.conversionFactor) != null ? _b : null,
      conversionFactorsInUse: DB.conversionFactorsInUse || incoming.conversionFactorsInUse || [],
      conversionBasis: DB.conversionBasis || incoming.conversionBasis || null,
      provisional: Boolean(DB.provisional || incoming.provisional),
      provisionalReason: [DB.provisionalReason, incoming.provisionalReason].filter(Boolean).join(" ") || null,
      datasets,
      boundaries: [...DB.boundaries || [], ...incoming.boundaries || []],
      sites: [...new Set(observations.map((o) => o.site))].sort(),
      categories: DB.categories || incoming.categories,
      taxa: [...taxa.values()].sort((a, b) => a.code - b.code),
      observations
    };
  }
  function showDeployVerdict() {
    return __async(this, null, function* () {
      if (typeof window !== "undefined" && window.__SAPNET_PREVIEW__) return;
      const el = $("deployVerdict");
      if (!el) return;
      let r;
      try {
        const { runDeployProbes: runDeployProbes2 } = yield Promise.resolve().then(() => (init_deploy_probe(), deploy_probe_exports));
        r = yield runDeployProbes2();
      } catch (e) {
        return;
      }
      if (DB.source === "redcap" || DB.source === "import") return;
      const v = r.verdict;
      el.hidden = false;
      el.className = v.cause === "working" ? "callout ok" : "callout warn";
      el.innerHTML = `<b>${esc3(v.title)}</b><p style="margin:8px 0 0">${esc3(v.detail)}</p><p style="margin:12px 0 4px"><b>To fix it</b></p><ol style="margin:0;padding-left:20px">` + v.fix.map((f) => `<li style="margin-bottom:4px">${esc3(f)}</li>`).join("") + `</ol><p class="muted" style="margin:12px 0 0;font-size:12px">Probe results \u2014 <code>/api/health</code> ${probeWord(r.api)}, <code>/.netlify/functions/health</code> ${probeWord(r.direct)}, <code>/netlify.toml</code> ${probeWord(r.toml)}.</p>`;
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
    });
  }
  var probeWord = (p) => p.status === 0 ? `no answer (${esc3(p.error || "failed")})` : `HTTP ${p.status}${p.ms ? ` in ${p.ms} ms` : ""}`;
  function basisNotes() {
    const basis = $("basisNote");
    if (DB.conversionBasis) {
      basis.hidden = false;
      basis.textContent = DB.conversionBasis;
      basis.className = (DB.conversionFactorsInUse || []).length > 1 ? "callout warn" : "callout ok";
    } else basis.hidden = true;
    const prov = $("provNote");
    if (DB.provisional && DB.provisionalReason) {
      prov.hidden = false;
      prov.textContent = DB.provisionalReason;
    } else prov.hidden = true;
  }
  function coverageLine() {
    const per = /* @__PURE__ */ new Map();
    for (const arr of DB.bySite.values()) for (const o of arr) {
      const k = o.datasetLabel || "Data";
      const e = per.get(k) || { lo: o.ts, hi: o.ts, n: 0 };
      e.lo = Math.min(e.lo, o.ts);
      e.hi = Math.max(e.hi, o.ts);
      e.n++;
      per.set(k, e);
    }
    $("spanNote").innerHTML = per.size ? "\xB7 " + [...per.entries()].map(([k, e]) => `${k} ${new Date(e.lo).toISOString().slice(0, 4)}\u2013${new Date(e.hi).toISOString().slice(0, 4)} (${e.n.toLocaleString("en-ZA")} site-days)`).join(" \xB7 ") : "";
  }
  var KB = (n) => n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`;
  function importSummary(db) {
    const files = db.importedFiles || [];
    const rows = files.map((f) => `<li><b>${esc3(f.file)}</b> (${KB(f.bytes)}) \u2192 ${esc3(f.label)}: ${f.siteDays.toLocaleString("en-ZA")} site-days across ${f.sites} site${f.sites === 1 ? "" : "s"}, ${esc3(f.from)} to ${esc3(f.to)}.</li>`).join("");
    const bad = (db.importProblems || []).map((p) => `<li><b>${esc3(p.file)}</b> \u2014 ${esc3(p.error)}</li>`).join("");
    return `<b>Showing data you loaded from ${files.length} file${files.length === 1 ? "" : "s"}.</b><ul style="margin:8px 0 0;padding-left:20px">${rows}</ul>` + (bad ? `<p style="margin:10px 0 0"><b>Not used:</b></p><ul style="margin:6px 0 0;padding-left:20px">${bad}</ul>` : "") + `<p style="margin:10px 0 0">This is kept in this browser only. <b>Forget loaded files</b> removes it and puts the dashboard back on the API.</p>`;
  }
  function wireImport() {
    const input = $("fileInput");
    const open = $("loadFiles");
    const forget = $("forgetFiles");
    if (!input || !open) return;
    const loaded = Boolean(DB && DB.importedFiles);
    if (forget) forget.hidden = !loaded;
    const refresh = $("refresh");
    if (refresh) {
      refresh.hidden = loaded || typeof window !== "undefined" && Boolean(window.__SAPNET_PREVIEW__);
    }
    if (loaded) {
      $("importNote").hidden = false;
      $("importNote").className = "callout ok";
      $("importNote").innerHTML = importSummary(DB);
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
    }
    open.onclick = () => input.click();
    input.onchange = () => __async(null, null, function* () {
      const files = Array.from(input.files || []);
      input.value = "";
      if (!files.length) return;
      const note = $("importNote");
      note.hidden = false;
      note.className = "callout";
      note.textContent = `Reading ${files.length} file${files.length === 1 ? "" : "s"}\u2026`;
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
      try {
        yield new Promise((r) => setTimeout(r, 30));
        const payload = yield importFiles(files, { factor: DB && DB.conversionFactor });
        const db = yield indexPayload(payload);
        let keptWarning = "";
        try {
          yield saveImported(payload);
        } catch (e) {
          keptWarning = String(e.message || e);
        }
        DB = db;
        restateAfterImport();
        if (keptWarning) {
          note.className = "callout warn";
          note.innerHTML = importSummary(DB) + `<p style="margin:10px 0 0">${esc3(keptWarning)}</p>`;
        }
      } catch (e) {
        note.className = "callout warn";
        note.innerHTML = `<b>Nothing could be read from ${files.length === 1 ? "that file" : "those files"}.</b><ul style="margin:8px 0 0;padding-left:20px">` + String(e.message || e).split("\n").map((l) => `<li>${esc3(l)}</li>`).join("") + `</ul><p style="margin:10px 0 0">In REDCap: <b>Data Exports, Reports, and Stats</b> \u2192 <b>All data</b> \u2192 export as <b>CSV (raw data)</b>. Labels instead of raw values is the usual cause.</p>`;
      }
    });
    if (forget) forget.onclick = () => __async(null, null, function* () {
      forget.disabled = true;
      try {
        yield forgetImported();
      } catch (e) {
      }
      location.reload();
    });
  }
  function restateAfterImport(opts = {}) {
    const keep = Boolean(opts.keepView);
    const sel = $("siteSel");
    const wantSite = keep && DB.sites.includes(state.site) ? state.site : DB.sites[0];
    sel.innerHTML = "";
    DB.sites.forEach((s) => {
      const o = document.createElement("option");
      o.value = o.textContent = s;
      sel.append(o);
    });
    state.site = wantSite;
    sel.value = state.site;
    if (!keep) {
      let newest = null;
      for (const arr of DB.bySite.values()) {
        const l = arr.length ? arr[arr.length - 1] : null;
        if (l && (!newest || l.ts > newest)) newest = l.ts;
      }
      state.anchor = new Date(newest || Date.now());
    }
    const dsSel = $("dsSel");
    if (dsSel) {
      const wantDs = keep ? state.dataset : "all";
      dsSel.innerHTML = '<option value="all">All</option>';
      for (const d of DB.datasets || []) {
        const o = document.createElement("option");
        o.value = d.dataset;
        o.textContent = d.label;
        dsSel.append(o);
      }
      $("dsField").hidden = !(DB.datasets && DB.datasets.length > 1);
      const exists = [...dsSel.options].some((o) => o.value === wantDs);
      state.dataset = exists ? wantDs : "all";
      dsSel.value = state.dataset;
    }
    wireImport();
    coverageLine();
    basisNotes();
    sourceLine();
    render();
  }
  var esc3 = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function sourceLine() {
    const badge = $("srcBadge");
    if (DB.source === "redcap") {
      badge.className = "badge live";
      badge.textContent = DB.datasets && DB.datasets.length > 1 ? `Live REDCap \xB7 ${DB.datasets.length} projects` : `Live REDCap \xB7 ${DB.schema} schema`;
    } else if (DB.source === "import") {
      badge.className = "badge live";
      badge.textContent = `REDCap export \xB7 ${(DB.importedFiles || []).length} file${(DB.importedFiles || []).length === 1 ? "" : "s"}`;
    } else if (DB.source === "file") {
      badge.className = "badge";
      badge.textContent = "Committed dataset";
    } else {
      badge.className = "badge demo";
      badge.textContent = "Demo data";
    }
    $("srcNote").textContent = DB.source === "redcap" ? `Refreshed ${new Date(DB.generatedAt).toLocaleString("en-ZA")}` : DB.source === "import" ? `Loaded ${new Date(DB.importedAt).toLocaleString("en-ZA")} \u2014 as current as the export.` : DB.source === "file" ? "Committed snapshot." : "No REDCap connection configured \u2014 showing synthetic data.";
    if (typeof window !== "undefined" && window.__SAPNET_PREVIEW__ && DB.source !== "import") {
      $("srcWarn").hidden = false;
      $("srcWarn").className = "callout info";
      $("srcWarn").innerHTML = "<b>This is a preview copy, showing demonstration data.</b> There is no server behind this page, so it cannot call the REDCap API. <b>It can still show your real data:</b> press <b>Load REDCap export\u2026</b> and choose the CSV files you downloaded from REDCap's Data Exports page. They are read in this browser and go nowhere. For the API connection instead, use your deployed Netlify site.";
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
      return;
    }
    if (DB.liveError) {
      $("srcWarn").hidden = false;
      $("srcWarn").innerHTML = `<b>Live REDCap data could not be loaded, so this is not your data.</b> ${esc3(DB.liveError)}. <span class="muted">Working out why\u2026</span>`;
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
      showDeployVerdict();
    } else if (DB.source === "demo") {
      showDeployVerdict();
      $("srcWarn").hidden = false;
      $("srcWarn").className = "callout info";
      $("srcWarn").innerHTML = "<b>These are demonstration figures, not SAPNET data.</b> The site has no REDCap connection configured. In Netlify, under Site configuration &rarr; Environment variables, set <code>REDCAP_URL</code>, <code>REDCAP_SOURCES</code> and a <code>REDCAP_TOKEN_&lt;KEY&gt;</code> for each project, then redeploy with <b>Clear cache and deploy site</b> \u2014 environment variables are read at build time, so an existing deploy will not pick them up. <code>/api/health</code> confirms whether they arrived.";
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
    } else if (DB.chunkWarning) {
      $("srcWarn").hidden = false;
      $("srcWarn").className = "callout warn";
      $("srcWarn").innerHTML = `<b>Part of the history is missing.</b> ${esc3(DB.chunkWarning)}`;
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
    } else if (DB.partialSources && DB.partialSources.length) {
      const names = DB.partialSources.map((s) => s.label || s.dataset).join(", ");
      const chunkable = DB.partialSources.filter((s) => s.chunkable && s.key);
      $("srcWarn").hidden = false;
      $("srcWarn").className = "callout warn";
      $("srcWarn").innerHTML = chunkable.length ? `<b>Showing ${names} as it loads.</b> That project is too large to export in one request, so it is being read in pieces. The figures below exclude it until it finishes, and the count beside the badge shows how far along it is.` : `<b>Showing live data without ${names}.</b> That project did not finish exporting inside the function's budget, so everything below excludes it. <code>${esc3(DB.partialSources[0].error || "")}</code>`;
      $("about").hidden = false;
      $("aboutToggle").setAttribute("aria-expanded", "true");
    } else {
      $("srcWarn").hidden = true;
      $("srcWarn").className = "callout warn";
    }
  }
  function refreshNow() {
    return __async(this, null, function* () {
      const btn = $("refresh");
      if (btn.disabled) return;
      const label = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = "\u21BB Refreshing\u2026";
      try {
        const fresh = yield loadData((msg) => {
          btn.innerHTML = "\u21BB " + msg;
        }, { force: true });
        if (fresh.source === "redcap") {
          DB = fresh;
          if (!DB.sites.includes(state.site)) state.site = DB.sites[0];
          sourceLine();
          render();
          btn.innerHTML = "\u2713 Updated";
        } else {
          btn.innerHTML = "\u21BB Not updated";
          $("srcWarn").hidden = false;
          $("srcWarn").innerHTML = "<b>Refresh did not reach REDCap, so the figures below are unchanged.</b> " + (fresh.liveError ? fresh.liveError : "No live connection is configured.") + " Check <code>/api/diagnostics</code> for the reason.";
          $("about").hidden = false;
        }
      } catch (e) {
        btn.innerHTML = "\u21BB Failed";
        console.error("Refresh failed:", e);
      }
      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = label;
      }, 2500);
    });
  }
  function downloadReport() {
    const art = document.querySelector(".report");
    if (!art) return;
    const { from } = windowDays();
    const weekNo = weekNumberOf(from.getTime());
    const style = `
    body{font-family:Georgia,serif;font-size:11pt;line-height:1.5;color:#000}
    h1{font-size:18pt;margin:0 0 2pt} h2{font-size:11pt;margin:14pt 0 3pt}
    .meta{font-size:10pt;color:#444;margin:0 0 14pt}
    p{margin:0 0 9pt}
    table{border-collapse:collapse;width:100%;font-size:10pt;margin-top:6pt}
    th,td{border:1px solid #999;padding:4pt 6pt;text-align:left}
    th{background:#eee} td.n,th.n{text-align:right}
    .unit{font-size:9pt;color:#444}`;
    const paras = [...art.querySelectorAll(".rsummary, .rsite")].map((sec) => {
      const h = sec.querySelector("h3");
      const t = sec.querySelector(".rtext");
      return `<h2>${h ? h.childNodes[0].textContent.trim() : ""}</h2><p>${t ? t.textContent.trim() : ""}</p>`;
    }).join("");
    const tables = [...art.querySelectorAll(".rtablewrap, .rrefwrap")].map((sec) => {
      const h = sec.querySelector("h3");
      const tbl = sec.querySelector("table");
      const unit = sec.querySelector(".unit");
      return `<h2>${h ? h.textContent.trim() : ""}</h2>` + (tbl ? tbl.outerHTML.replace(/<span class="rb[^"]*"[^>]*><\/span>/g, "") : "") + (unit ? `<p class="unit">${unit.textContent}</p>` : "");
    }).join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
    <title>SAPNET week ${weekNo}</title><style>${style}</style></head><body>
    <h1>SAPNET pollen and spore report</h1>
    <p class="meta">Week ${weekNo} &middot; ${weekRangeLabel(from.getTime())}</p>
    ${paras}${tables}
    </body></html>`;
    const name = `SAPNET_Week_${weekNo}_${from.toISOString().slice(0, 10)}.doc`;
    const blob = new Blob(["\uFEFF", html], { type: "application/msword" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  }
  function exportCsv() {
    var _a;
    const { days, label } = windowDays();
    const T = DB.taxaByCode;
    const head = [
      "site",
      "date",
      "dataset",
      "method_version",
      "conversion_factor",
      "day_status",
      "status_reason",
      "valid_hours",
      "taxon_code",
      "scientific_name",
      "category",
      "raw_count",
      "converted_count_per_m3"
    ];
    const STATUS = { 1: "complete", 2: "partial", 3: "not_collected", 4: "invalidated" };
    const q = (v) => `"${String(v != null ? v : "").replace(/"/g, '""')}"`;
    const rows = [head.join(",")];
    for (const d of days) {
      const base = [
        d.site,
        d.date,
        q(d.datasetLabel),
        q(d.methodVersion),
        (_a = d.conversionFactor) != null ? _a : "",
        STATUS[d.status],
        q(d.reasonLabel || ""),
        d.validHours
      ];
      const codes = Object.keys(d.counts);
      if (!codes.length) {
        rows.push([...base, "", "", "", "", ""].join(","));
        continue;
      }
      for (const c of codes) {
        const t = T.get(+c) || { sci: "", category: Math.floor(+c / 1e3) };
        rows.push([
          ...base,
          c,
          q(t.sci),
          q((CAT[t.category] || CAT[9]).n),
          d.raw && d.raw[c] !== void 0 ? d.raw[c] : "",
          d.counts[c].toFixed(3)
        ].join(","));
      }
    }
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sapnet_${state.site.replace(/\s+/g, "-")}_${label.replace(/[^\w]+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  function shift(dir) {
    const a = state.anchor, y = a.getUTCFullYear(), m = a.getUTCMonth();
    if (state.period === "report" || state.period === "week")
      state.anchor = new Date(a.getTime() + dir * 7 * DAY);
    else if (state.period === "month") state.anchor = new Date(Date.UTC(y, m + dir, 15));
    else if (state.period === "quarter") state.anchor = new Date(Date.UTC(y, m + dir * 3, 15));
    else if (state.period === "year") state.anchor = new Date(Date.UTC(y + dir, 6, 1));
    render();
  }
  var BUILD = "2026-12-10";
  function init() {
    return __async(this, null, function* () {
      window.__sapnetStarted = Date.now();
      try {
        applyTheme(localStorage.getItem("sapnet-theme"));
      } catch (e) {
        applyTheme(null);
      }
      initTooltip();
      console.info(`SAPNET dashboard build ${BUILD}`);
      const watchdog = new Promise((resolve) => setTimeout(
        () => resolve({ __watchdog: true }),
        4e4
      ));
      const kept = yield loadImported();
      if (kept) {
        const el = $("loading");
        if (el) el.innerHTML = '<span class="spin"></span>Reading the data you loaded\u2026';
        try {
          DB = yield indexPayload(kept);
        } catch (e) {
          console.warn("The kept import would not index; falling back.", e);
          DB = null;
        }
      }
      if (!DB) {
        DB = yield Promise.race([
          loadData((msg) => {
            const el = $("loading");
            if (el) el.innerHTML = `<span class="spin"></span>${msg}`;
          }),
          watchdog
        ]);
      }
      if (DB && DB.__watchdog) {
        $("loading").innerHTML = `<p style="max-width:52ch;margin:0 auto;text-align:left;line-height:1.6">
         <b>Loading did not finish within 30 seconds.</b><br><br>
         Something the page requested accepted the connection and never answered.
         Open the browser console and the Network tab, reload, and look for the
         request that stays pending \u2014 that is the one to chase.<br><br>
         <code>/api/health</code> answers instantly and will say whether the REDCap
         tokens are configured at all.<br><br>
         Build ${BUILD}.
       </p>`;
        return;
      }
      state.site = DB.sites[0];
      const siteDays = DB.bySite.get(state.site) || [];
      const last = siteDays.length ? siteDays[siteDays.length - 1] : null;
      let newest = null;
      for (const arr of DB.bySite.values()) {
        const l = arr.length ? arr[arr.length - 1] : null;
        if (l && (!newest || l.ts > newest)) newest = l.ts;
      }
      state.anchor = new Date(newest || (last ? last.ts : Date.now()));
      const sel = $("siteSel");
      DB.sites.forEach((s) => {
        const o = document.createElement("option");
        o.value = o.textContent = s;
        sel.append(o);
      });
      sel.value = state.site;
      const dsSel = $("dsSel");
      if (DB.datasets && DB.datasets.length > 1) {
        const all = document.createElement("option");
        all.value = "all";
        all.textContent = "All datasets";
        dsSel.append(all);
        for (const d of DB.datasets) {
          const o = document.createElement("option");
          o.value = d.dataset;
          o.textContent = d.label;
          dsSel.append(o);
        }
        $("dsField").hidden = false;
        dsSel.onchange = (e) => {
          state.dataset = e.target.value;
          render();
        };
      }
      coverageLine();
      sourceLine();
      basisNotes();
      wireImport();
      fillInChunkedSources();
      const PERIODS = ["report", "overview", "week", "month", "quarter", "year"];
      function setPeriod(p, push = true) {
        if (!PERIODS.includes(p)) p = "report";
        state.period = p;
        document.querySelectorAll(".tab").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.p === p)));
        if (push && location.hash.slice(1) !== p) location.hash = p;
        render();
      }
      document.querySelectorAll(".tab").forEach((t) => t.onclick = () => setPeriod(t.dataset.p));
      window.addEventListener("hashchange", () => setPeriod(location.hash.slice(1), false));
      sel.onchange = (e) => {
        state.site = e.target.value;
        render();
      };
      $("catSel").onchange = (e) => {
        state.key = e.target.value;
        render();
      };
      $("prev").onclick = () => shift(-1);
      $("next").onclick = () => shift(1);
      $("refresh").onclick = refreshNow;
      $("reportDoc").onclick = downloadReport;
      $("csv").onclick = exportCsv;
      $("print").onclick = () => window.print();
      $("aboutToggle").onclick = (e) => {
        const open = $("about").hidden;
        $("about").hidden = !open;
        e.currentTarget.setAttribute("aria-expanded", String(open));
      };
      $("theme").onclick = () => {
        applyTheme(state.theme === "dark" ? "light" : "dark");
        render();
      };
      const { lo, hi } = span(null);
      const jump = $("jump");
      if (lo !== null) {
        jump.min = new Date(lo).toISOString().slice(0, 10);
        jump.max = new Date(hi).toISOString().slice(0, 10);
      }
      jump.onchange = (e) => {
        if (!e.target.value) return;
        state.anchor = /* @__PURE__ */ new Date(e.target.value + "T00:00:00Z");
        if (state.period === "overview") {
          setPeriod("month");
          return;
        }
        render();
      };
      $("first").onclick = () => {
        const { lo: lo2 } = span(state.site);
        if (lo2 !== null) {
          state.anchor = new Date(lo2);
          render();
        }
      };
      $("last").onclick = () => {
        const { hi: hi2 } = span(state.site);
        if (hi2 !== null) {
          state.anchor = new Date(hi2);
          render();
        }
      };
      const stamp = document.querySelector("footer .stamp");
      if (stamp) stamp.textContent = `Build ${BUILD} \xB7 check release status before citing`;
      $("loading").remove();
      $("app").hidden = false;
      setPeriod(location.hash.slice(1) || "report", false);
    });
  }
  init().catch((err) => {
    $("loading").innerHTML = `Could not start the dashboard.<br><br>
    <span style="color:var(--critical)">${err.message}</span>`;
    console.error(err);
  });
})();
