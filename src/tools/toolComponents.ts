import React, { lazy } from 'react';

/**
 * Lazy-loaded slug-to-component map for all implemented tools.
 * Code-splits every utility into its own async chunk so the homepage stays lightweight
 * even as the registry scales to 100+ tools.
 */
export const TOOL_COMPONENTS: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  'image-compressor': lazy(() =>
    import('./ImageCompressorTool').then((m) => ({ default: m.ImageCompressorTool }))
  ),
  'image-resizer': lazy(() =>
    import('./ImageResizerTool').then((m) => ({ default: m.ImageResizerTool }))
  ),
  'word-counter': lazy(() =>
    import('./WordCounterTool').then((m) => ({ default: m.WordCounterTool }))
  ),
  'age-calculator': lazy(() =>
    import('./AgeCalculatorTool').then((m) => ({ default: m.AgeCalculatorTool }))
  ),
  'percentage-calculator': lazy(() =>
    import('./PercentageCalculatorTool').then((m) => ({ default: m.PercentageCalculatorTool }))
  ),
  'json-formatter': lazy(() =>
    import('./JsonFormatterTool').then((m) => ({ default: m.JsonFormatterTool }))
  ),
  'unit-converter': lazy(() =>
    import('./UnitConverterTool').then((m) => ({ default: m.UnitConverterTool }))
  ),
  'case-converter': lazy(() =>
    import('./CaseConverterTool').then((m) => ({ default: m.CaseConverterTool }))
  ),
  'color-converter-contrast': lazy(() =>
    import('./ColorConverterTool').then((m) => ({ default: m.ColorConverterTool }))
  ),
  'unix-timestamp-converter': lazy(() =>
    import('./UnixTimestampTool').then((m) => ({ default: m.UnixTimestampTool }))
  ),
  'meta-tag-generator': lazy(() =>
    import('./MetaTagGeneratorTool').then((m) => ({ default: m.MetaTagGeneratorTool }))
  ),
  'file-hash-base64': lazy(() =>
    import('./FileHashBase64Tool').then((m) => ({ default: m.FileHashBase64Tool }))
  ),
  'base64-converter': lazy(() =>
    import('./Base64ConverterTool').then((m) => ({ default: m.Base64ConverterTool }))
  ),
  'url-encoder-decoder': lazy(() =>
    import('./UrlEncoderDecoderTool').then((m) => ({ default: m.UrlEncoderDecoderTool }))
  ),
  'password-generator': lazy(() =>
    import('./PasswordGeneratorTool').then((m) => ({ default: m.PasswordGeneratorTool }))
  ),
  // Image Tools (4 new)
  'image-format-converter': lazy(() =>
    import('./ImageFormatConverterTool').then((m) => ({ default: m.ImageFormatConverterTool }))
  ),
  'image-to-base64': lazy(() =>
    import('./ImageToBase64Tool').then((m) => ({ default: m.ImageToBase64Tool }))
  ),
  'image-cropper': lazy(() =>
    import('./ImageCropperTool').then((m) => ({ default: m.ImageCropperTool }))
  ),
  'image-rotator': lazy(() =>
    import('./ImageRotatorTool').then((m) => ({ default: m.ImageRotatorTool }))
  ),
  // PDF Tools (4 new)
  'pdf-merger': lazy(() =>
    import('./PdfMergerTool').then((m) => ({ default: m.PdfMergerTool }))
  ),
  'pdf-splitter': lazy(() =>
    import('./PdfSplitterTool').then((m) => ({ default: m.PdfSplitterTool }))
  ),
  'pdf-to-images': lazy(() =>
    import('./PdfToImagesTool').then((m) => ({ default: m.PdfToImagesTool }))
  ),
  'images-to-pdf': lazy(() =>
    import('./ImagesToPdfTool').then((m) => ({ default: m.ImagesToPdfTool }))
  ),
  // Text Tools (4 new)
  'text-reverser': lazy(() =>
    import('./TextReverserTool').then((m) => ({ default: m.TextReverserTool }))
  ),
  'remove-duplicate-lines': lazy(() =>
    import('./RemoveDuplicateLinesTool').then((m) => ({ default: m.RemoveDuplicateLinesTool }))
  ),
  'text-sorter': lazy(() =>
    import('./TextSorterTool').then((m) => ({ default: m.TextSorterTool }))
  ),
  'extra-spaces-remover': lazy(() =>
    import('./ExtraSpacesRemoverTool').then((m) => ({ default: m.ExtraSpacesRemoverTool }))
  ),
  // Calculator Tools (4 new)
  'discount-calculator': lazy(() =>
    import('./DiscountCalculatorTool').then((m) => ({ default: m.DiscountCalculatorTool }))
  ),
  'gst-calculator': lazy(() =>
    import('./GstCalculatorTool').then((m) => ({ default: m.GstCalculatorTool }))
  ),
  'loan-emi-calculator': lazy(() =>
    import('./LoanEmiCalculatorTool').then((m) => ({ default: m.LoanEmiCalculatorTool }))
  ),
  'tip-calculator': lazy(() =>
    import('./TipCalculatorTool').then((m) => ({ default: m.TipCalculatorTool }))
  ),
  // Developer Tools (4 new)
  'html-formatter': lazy(() =>
    import('./HtmlFormatterTool').then((m) => ({ default: m.HtmlFormatterTool }))
  ),
  'css-minifier': lazy(() =>
    import('./CssMinifierTool').then((m) => ({ default: m.CssMinifierTool }))
  ),
  'javascript-minifier': lazy(() =>
    import('./JsMinifierTool').then((m) => ({ default: m.JsMinifierTool }))
  ),
  'html-encoder-decoder': lazy(() =>
    import('./HtmlEncoderDecoderTool').then((m) => ({ default: m.HtmlEncoderDecoderTool }))
  ),
  // SEO Tools (5 new; meta-tag-generator already registered)
  'robots-txt-generator': lazy(() =>
    import('./RobotsTxtGeneratorTool').then((m) => ({ default: m.RobotsTxtGeneratorTool }))
  ),
  'xml-sitemap-generator': lazy(() =>
    import('./XmlSitemapGeneratorTool').then((m) => ({ default: m.XmlSitemapGeneratorTool }))
  ),
  'slug-generator': lazy(() =>
    import('./SlugGeneratorTool').then((m) => ({ default: m.SlugGeneratorTool }))
  ),
  'serp-snippet-preview': lazy(() =>
    import('./SerpSnippetPreviewTool').then((m) => ({ default: m.SerpSnippetPreviewTool }))
  ),
  'open-graph-generator': lazy(() =>
    import('./OpenGraphGeneratorTool').then((m) => ({ default: m.OpenGraphGeneratorTool }))
  ),
  // Converter Tools (8 new)
  'length-converter': lazy(() =>
    import('./LengthConverterTool').then((m) => ({ default: m.LengthConverterTool }))
  ),
  'weight-converter': lazy(() =>
    import('./WeightConverterTool').then((m) => ({ default: m.WeightConverterTool }))
  ),
  'temperature-converter': lazy(() =>
    import('./TemperatureConverterTool').then((m) => ({ default: m.TemperatureConverterTool }))
  ),
  'speed-converter': lazy(() =>
    import('./SpeedConverterTool').then((m) => ({ default: m.SpeedConverterTool }))
  ),
  'data-storage-converter': lazy(() =>
    import('./DataStorageConverterTool').then((m) => ({ default: m.DataStorageConverterTool }))
  ),
  'number-base-converter': lazy(() =>
    import('./NumberBaseConverterTool').then((m) => ({ default: m.NumberBaseConverterTool }))
  ),
  'binary-to-text-converter': lazy(() =>
    import('./BinaryToTextTool').then((m) => ({ default: m.BinaryToTextTool }))
  ),
  'roman-numeral-converter': lazy(() =>
    import('./RomanNumeralConverterTool').then((m) => ({ default: m.RomanNumeralConverterTool }))
  ),
  // Date & Time Tools (5 new; unix-timestamp-converter already registered)
  'date-difference-calculator': lazy(() =>
    import('./DateDifferenceTool').then((m) => ({ default: m.DateDifferenceTool }))
  ),
  'days-between-dates': lazy(() =>
    import('./DaysBetweenDatesTool').then((m) => ({ default: m.DaysBetweenDatesTool }))
  ),
  'countdown-calculator': lazy(() =>
    import('./CountdownCalculatorTool').then((m) => ({ default: m.CountdownCalculatorTool }))
  ),
  'time-duration-calculator': lazy(() =>
    import('./TimeDurationCalculatorTool').then((m) => ({ default: m.TimeDurationCalculatorTool }))
  ),
  'time-zone-converter': lazy(() =>
    import('./TimeZoneConverterTool').then((m) => ({ default: m.TimeZoneConverterTool }))
  ),
  // Color Tools (5 new)
  'color-picker': lazy(() =>
    import('./ColorPickerTool').then((m) => ({ default: m.ColorPickerTool }))
  ),
  'hex-to-rgb-converter': lazy(() =>
    import('./HexToRgbTool').then((m) => ({ default: m.HexToRgbTool }))
  ),
  'rgb-to-hex-converter': lazy(() =>
    import('./RgbToHexTool').then((m) => ({ default: m.RgbToHexTool }))
  ),
  'gradient-generator': lazy(() =>
    import('./GradientGeneratorTool').then((m) => ({ default: m.GradientGeneratorTool }))
  ),
  'color-palette-generator': lazy(() =>
    import('./ColorPaletteGeneratorTool').then((m) => ({ default: m.ColorPaletteGeneratorTool }))
  ),
  // File Tools (5 new)
  'file-size-converter': lazy(() =>
    import('./FileSizeConverterTool').then((m) => ({ default: m.FileSizeConverterTool }))
  ),
  'file-extension-checker': lazy(() =>
    import('./FileExtensionCheckerTool').then((m) => ({ default: m.FileExtensionCheckerTool }))
  ),
  'csv-to-json': lazy(() =>
    import('./CsvToJsonTool').then((m) => ({ default: m.CsvToJsonTool }))
  ),
  'json-to-csv': lazy(() =>
    import('./JsonToCsvTool').then((m) => ({ default: m.JsonToCsvTool }))
  ),
  'text-to-pdf': lazy(() =>
    import('./TextToPdfTool').then((m) => ({ default: m.TextToPdfTool }))
  ),
};
