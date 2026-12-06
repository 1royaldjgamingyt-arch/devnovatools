import { FAQItem, ToolDefinition } from '../types/tools';

export interface ToolGuideContent {
  instructions: string[];
  faqs: FAQItem[];
}

const TOOL_GUIDES: Record<string, ToolGuideContent> = {
  'image-compressor': {
    instructions: [
      'Drag and drop a JPG, JPEG, PNG, or WebP image into the upload area, or click Select Image to browse your device.',
      'Choose your preferred output format (WebP offers the smallest file size for websites; JPEG works universally).',
      'Adjust the compression quality slider and compare the before-and-after preview alongside exact byte savings.',
      'Click Download to save the compressed image directly to your device with zero watermarks.',
    ],
    faqs: [
      {
        id: 'ic-1',
        question: 'Are my photos uploaded to a server during compression?',
        answer:
          'No. Compression runs locally inside your browser using the HTML5 Canvas API. Your images never leave your device.',
      },
      {
        id: 'ic-2',
        question: 'Why did a PNG file stay a similar size when keeping PNG output?',
        answer:
          'PNG is a lossless format. For the biggest file size reduction on photos, switch the Output Format to WebP or JPEG and adjust the quality slider to 75–85%.',
      },
      {
        id: 'ic-3',
        question: 'Does DevNovaTools add watermarks or reduce image dimensions?',
        answer:
          'Never. Your compressed image keeps its original pixel dimensions and has zero watermarks.',
      },
    ],
  },
  'image-resizer': {
    instructions: [
      'Upload or drag and drop a JPG, JPEG, PNG, or WebP image from your computer or phone.',
      'Enter your desired pixel Width and Height, or click a quick preset such as Full HD (1920×1080) or Open Graph (1200×630).',
      'Keep Ratio Locked enabled to prevent stretching, or unlock it if you need exact custom proportions.',
      'Select your output format (PNG, JPEG, or WebP), compare the original and resized file sizes, and click Download Resized.',
    ],
    faqs: [
      {
        id: 'ir-1',
        question: 'How does Maintain Aspect Ratio work?',
        answer:
          'When Ratio Locked is active, changing either width or height automatically recalculates the other dimension using your image’s original proportions so nothing looks distorted.',
      },
      {
        id: 'ir-2',
        question: 'What is the maximum supported output size?',
        answer:
          'You can resize images up to 8000 × 8000 pixels, processed locally in your browser without file uploads.',
      },
    ],
  },
  'word-counter': {
    instructions: [
      'Type directly into the text editor or paste your essay, blog post, email, or social caption.',
      'Review live counts for words, characters, characters without spaces, sentences, paragraphs, and reading time at the top.',
      'Scroll down to inspect top keyword density and estimated speaking duration.',
      'Use Copy to copy your text or Clear to start a fresh draft.',
    ],
    faqs: [
      {
        id: 'wc-1',
        question: 'How is estimated reading time calculated?',
        answer:
          'Reading time uses an average silent reading pace of 200 words per minute, while speaking time uses 130 words per minute.',
      },
      {
        id: 'wc-2',
        question: 'Is my writing saved or logged anywhere?',
        answer:
          'No. All counting runs locally in browser memory and disappears as soon as you clear or close the tab.',
      },
    ],
  },
  'case-converter': {
    instructions: [
      'Paste or type your text into the editor box.',
      'Click UPPERCASE, lowercase, Title Case, Sentence Case, or a developer naming style (camelCase, snake_case, kebab-case).',
      'Review the updated word and character totals below the buttons.',
      'Click Copy Result to place the transformed text onto your clipboard.',
    ],
    faqs: [
      {
        id: 'cc-1',
        question: 'What is the difference between Title Case and Sentence Case?',
        answer:
          'Title Case capitalizes the first letter of every word (ideal for headings), whereas Sentence Case capitalizes only the first word of each sentence.',
      },
      {
        id: 'cc-2',
        question: 'Can I convert variable names for programming?',
        answer:
          'Yes. In addition to editorial cases, you can convert text into camelCase, PascalCase, snake_case, and kebab-case with one click.',
      },
    ],
  },
  'json-formatter': {
    instructions: [
      'Paste raw or minified JSON into the editor, or click Sample to load an example payload.',
      'Check the status bar below the editor to verify syntax validity or inspect exact Line and Column error hints.',
      'Click Beautify (with 2 spaces, 4 spaces, or tabs), Minify, or Sort Keys to transform the JSON structure.',
      'Use Copy to copy the formatted output or Download to save it as a .json file.',
    ],
    faqs: [
      {
        id: 'jf-1',
        question: 'Is it safe to paste sensitive API responses or config files?',
        answer:
          'Yes. JSON parsing, validation, and formatting happen 100% locally in your browser with zero network requests.',
      },
      {
        id: 'jf-2',
        question: 'Why does JSON validation reject single quotes or trailing commas?',
        answer:
          'Strict JSON (RFC 8259) requires double quotes around property names and string values and does not permit trailing commas after the last item.',
      },
    ],
  },
  'base64-converter': {
    instructions: [
      'Choose Encode to Base64 or Decode Base64 from the mode switch at the top.',
      'Paste plain UTF-8 text (to encode) or a Base64 string (to decode) in the left input box.',
      'Optionally enable URL-safe Base64 if you need output without +, /, or = padding for URLs or JWTs.',
      'Verify the green validation status and click Copy Output to copy your converted result.',
    ],
    faqs: [
      {
        id: 'b64-1',
        question: 'Does this Base64 converter support emojis and international characters?',
        answer:
          'Yes. Unlike basic btoa/atob scripts that fail on non-ASCII characters, this tool encodes and decodes full UTF-8 byte streams cleanly.',
      },
      {
        id: 'b64-2',
        question: 'Is Base64 encryption?',
        answer:
          'No. Base64 is a reversible text encoding format used to transport binary or text data safely—it does not hide or encrypt secrets.',
      },
    ],
  },
  'url-encoder-decoder': {
    instructions: [
      'Select Encode URL or Decode URL at the top of the workspace.',
      'Pick Query / Component (encodeURIComponent) when encoding parameter values, or Full URL (encodeURI) to keep protocol and path slashes intact.',
      'Paste your URL or query value into the input panel—spaces, &, ?, =, and Unicode characters are handled automatically.',
      'Click Copy Output to copy the clean result or Swap to reverse the conversion.',
    ],
    faqs: [
      {
        id: 'url-1',
        question: 'When should I use encodeURIComponent vs. encodeURI?',
        answer:
          'Use encodeURIComponent for query parameter values (like ?q=...) so characters such as & and = do not break the URL. Use encodeURI when encoding an entire URL while keeping https:// and / intact.',
      },
      {
        id: 'url-2',
        question: 'Why did decoding show a malformed percent-encoding error?',
        answer:
          'Percent-encoded values must follow %XX hexadecimal notation (for example %20 for a space). A stray % symbol not followed by two hex digits cannot be decoded.',
      },
    ],
  },
  'password-generator': {
    instructions: [
      'Set your target password length using the slider or numeric field (16+ characters is recommended for strong security).',
      'Choose which character sets to include: Uppercase, Lowercase, Numbers, and Symbols.',
      'Optionally exclude ambiguous characters (I, l, 1, O, 0) if you need to type the password manually.',
      'Click Regenerate for a fresh password and Copy to save it to your password manager.',
    ],
    faqs: [
      {
        id: 'pw-1',
        question: 'How are passwords generated securely without a server?',
        answer:
          'This tool uses your browser’s cryptographically secure window.crypto.getRandomValues() API with unbiased rejection sampling. Passwords are generated entirely on your device and are never transmitted or logged.',
      },
      {
        id: 'pw-2',
        question: 'What makes a password strong?',
        answer:
          'Length and randomness matter most. Combining 16 or more characters across uppercase, lowercase, numbers, and symbols produces over 100 bits of entropy.',
      },
    ],
  },
  'age-calculator': {
    instructions: [
      'Select a Date of Birth using the calendar input (future dates are automatically validated).',
      'Keep Calculate Age At Date set to today, or pick a specific past or future reference date.',
      'Read the exact chronological breakdown in years, months, and days along with the day of the week you were born.',
      'Check the next birthday countdown and total months, weeks, days, and hours lived.',
    ],
    faqs: [
      {
        id: 'age-1',
        question: 'How does the Age Calculator handle leap years and February 29 birthdays?',
        answer:
          'Month lengths (28, 29, 30, or 31 days) are calculated using exact calendar dates. In non-leap years, Feb 29 birthdays count toward Feb 28 for the upcoming birthday countdown.',
      },
      {
        id: 'age-2',
        question: 'Can I calculate someone’s age on a specific historical or future date?',
        answer:
          'Yes. Change the Calculate Age At Date field to any date on or after the date of birth to compute exact chronological age on that day.',
      },
    ],
  },
  'percentage-calculator': {
    instructions: [
      'Use Card 1 to calculate any percentage of a base number (for example, 20% of 450).',
      'Use Card 2 to apply a percentage increase such as sales tax, tips, or price markups.',
      'Use Card 3 to compute a percentage decrease such as retail discounts or budget reductions.',
      'Use Card 4 to compare two values and view both symmetric Percentage Difference and directional Percentage Change.',
    ],
    faqs: [
      {
        id: 'pct-1',
        question: 'What is the difference between Percentage Difference and Percentage Change?',
        answer:
          'Percentage Difference compares two values symmetrically using their average as the denominator: |A − B| / ((|A| + |B|) / 2) × 100. Percentage Change measures directional growth or decline relative to the starting value A: (B − A) / |A| × 100.',
      },
      {
        id: 'pct-2',
        question: 'Why does Percentage Difference show an error when both numbers are 0?',
        answer:
          'Because the formula divides by the average of the two numbers, entering 0 for both values would cause division by zero.',
      },
    ],
  },
  'image-format-converter': {
    instructions: [
      'Upload or drag and drop any JPG, PNG, WebP, GIF, or BMP image from your device.',
      'Select your target output format: PNG (lossless transparency), JPG (universal compatibility), or WebP (modern compact web format).',
      'Adjust quality for JPG/WebP and pick a background fill color when converting transparent images into JPG.',
      'Preview the converted file size comparison and click Download to save your converted image with no watermarks.',
    ],
    faqs: [
      {
        id: 'ifc-1',
        question: 'What happens to transparent areas when converting PNG or WebP to JPG?',
        answer:
          'Because JPG does not support transparency, DevNovaTools fills transparent pixels with your chosen background color (white by default) instead of turning them black.',
      },
      {
        id: 'ifc-2',
        question: 'Does converting image formats upload my files anywhere?',
        answer:
          'No. Format conversion uses the browser HTML5 Canvas API locally on your device so your images stay completely private.',
      },
    ],
  },
  'image-to-base64': {
    instructions: [
      'Select or drop an image file (JPG, PNG, WebP, GIF, or SVG) into the upload area.',
      'Choose your output format: Full Data URI, Raw Base64 string, HTML <img> snippet, or CSS background-image rule.',
      'Inspect the original file size alongside the resulting Base64 character count and byte overhead.',
      'Click Copy to paste the snippet directly into your code, or Download .txt to save the encoded output.',
    ],
    faqs: [
      {
        id: 'i2b-1',
        question: 'Why is the Base64 string roughly 33% larger than the original image file?',
        answer:
          'Base64 encodes every 3 bytes of binary data into 4 ASCII characters. It is ideal for small icons, inline emails, and single-file demos, while larger photos should usually remain external image files.',
      },
      {
        id: 'i2b-2',
        question: 'Can I paste the Data URI straight into an HTML src attribute?',
        answer:
          'Yes. The Full Data URI mode includes the proper data:image/...;base64, prefix required by browsers in HTML and CSS.',
      },
    ],
  },
  'image-cropper': {
    instructions: [
      'Upload a JPG, PNG, or WebP image into the cropper workspace.',
      'Choose a quick aspect ratio preset (Freeform, 1:1 Square, 16:9, 4:3, 3:2, or 9:16) or enter exact pixel coordinates for X, Y, Width, and Height.',
      'Check the shaded crop overlay on the source preview and verify the live cropped result beside it.',
      'Pick your preferred output format (PNG, JPG, or WebP) and click Download Cropped Image.',
    ],
    faqs: [
      {
        id: 'icr-1',
        question: 'Are crop coordinates measured in original image pixels?',
        answer:
          'Yes. X, Y, Width, and Height always correspond directly to the true pixel dimensions of your uploaded image, even when the preview is scaled down to fit your screen.',
      },
      {
        id: 'icr-2',
        question: 'Does cropping reduce the quality of the remaining area?',
        answer:
          'Choosing PNG exports an uncompressed lossless crop. For JPG or WebP, the tool exports at high 92% quality so edges stay crisp.',
      },
    ],
  },
  'image-rotator': {
    instructions: [
      'Upload a JPG, PNG, or WebP image to open the rotation controls.',
      'Use the quick 90° Left, 90° Right, or 180° buttons, or drag the custom angle slider anywhere from -180° to +180°.',
      'Optionally toggle Flip Horizontal or Flip Vertical to mirror your image.',
      'Select your output format, verify the updated dimensions in the live preview, and download the rotated file.',
    ],
    faqs: [
      {
        id: 'iro-1',
        question: 'Will rotating an image by a custom angle cut off the corners?',
        answer:
          'No. The output canvas automatically expands its bounding box so the entire rotated image stays visible without clipping.',
      },
      {
        id: 'iro-2',
        question: 'How are corner gaps filled when rotating by non-90° angles?',
        answer:
          'PNG and WebP exports can preserve transparent corners, or you can choose a solid background fill color (automatically applied for JPG exports).',
      },
    ],
  },
  'pdf-merger': {
    instructions: [
      'Add two or more PDF files by dragging them into the upload zone or clicking Select PDF Files.',
      'Review each document’s file size and page count, and use the Up/Down buttons to set the exact merge order.',
      'Click Merge PDFs to combine all pages locally inside your browser using pdf-lib.',
      'Click Download Merged PDF to save the combined document immediately with zero watermarks.',
    ],
    faqs: [
      {
        id: 'pm-1',
        question: 'Are my PDF documents uploaded to a cloud server to be merged?',
        answer:
          'Never. Merging happens 100% locally in your web browser using pdf-lib. Your contracts, statements, and personal documents stay on your device.',
      },
      {
        id: 'pm-2',
        question: 'What happens if one of my PDFs is password-protected?',
        answer:
          'Encrypted or password-locked PDFs cannot be modified without unlocking them first. The tool detects encrypted files and displays a clear error message.',
      },
    ],
  },
  'pdf-splitter': {
    instructions: [
      'Upload a multi-page PDF document from your device.',
      'Choose either Extract Page Range into one PDF (for example: 1-3, 5, 8-10) or Split Every Page into Individual PDFs.',
      'Click Split PDF to generate your new PDF file(s) locally in your browser.',
      'Download the extracted PDF or click individual page download buttons as needed.',
    ],
    faqs: [
      {
        id: 'ps-1',
        question: 'How should I format custom page ranges?',
        answer:
          'Enter comma-separated page numbers and hyphenated ranges using 1-based page numbers—for example, "1-3, 5, 7-9". Out-of-bounds or invalid ranges are caught before processing.',
      },
      {
        id: 'ps-2',
        question: 'Does splitting a PDF change text clarity or vector graphics?',
        answer:
          'No. Pages are copied directly at the PDF object level using pdf-lib, preserving crisp selectable text, fonts, and vector graphics.',
      },
    ],
  },
  'pdf-to-images': {
    instructions: [
      'Upload a PDF file to inspect its total page count.',
      'Select your output image format (PNG, JPG, or WebP), resolution scale (1x, 1.5x, or 2x), and optional page range.',
      'Click Convert to Images to render each selected page locally using PDF.js and Canvas.',
      'Preview the rendered thumbnails and download individual pages or all rendered images.',
    ],
    faqs: [
      {
        id: 'p2i-1',
        question: 'Which scale setting should I choose?',
        answer:
          '1x (72 DPI) is ideal for quick previews and lightweight thumbnails, 1.5x offers balanced web clarity, and 2x produces crisp high-DPI images suitable for slides and documents.',
      },
      {
        id: 'p2i-2',
        question: 'Can I convert only specific pages of a large PDF?',
        answer:
          'Yes. Enter a custom range like "1-5" or "2, 4, 6" in the Page Range field to render only the pages you need and keep memory usage fast.',
      },
    ],
  },
  'images-to-pdf': {
    instructions: [
      'Upload one or more JPG, PNG, or WebP images from your device.',
      'Reorder images using the arrow controls so pages appear in the exact sequence you want.',
      'Pick a page size (A4, US Letter, or Auto Fit to Image), orientation (Portrait or Landscape), and page margin.',
      'Click Create PDF and download your finished multi-page PDF document with zero watermarks.',
    ],
    faqs: [
      {
        id: 'i2p-1',
        question: 'How are WebP images handled when creating a PDF?',
        answer:
          'WebP images are automatically decoded via HTML5 Canvas into lossless PNG frames before embedding into the PDF so every standard PDF viewer opens them cleanly.',
      },
      {
        id: 'i2p-2',
        question: 'What is the difference between Auto Fit and A4 / US Letter?',
        answer:
          'Auto Fit sizes each PDF page to match the exact aspect ratio of its image with no extra borders. A4 and US Letter place each image neatly centered inside standard printable paper sizes.',
      },
    ],
  },
  'text-reverser': {
    instructions: [
      'Paste or type any text into the input panel.',
      'Pick a reversal mode: Reverse Characters, Reverse Word Order, Reverse Line Order, or Reverse Each Word.',
      'Inspect the live transformed output immediately on the right.',
      'Click Copy Output to copy the result or Swap to feed it back into the input.',
    ],
    faqs: [
      {
        id: 'tr-1',
        question: 'Does Reverse Characters break emojis or accented letters?',
        answer:
          'No. Where supported, the tool splits text into Unicode grapheme clusters (Intl.Segmenter) so compound emojis and combined characters stay intact instead of becoming garbled.',
      },
      {
        id: 'tr-2',
        question: 'What is the difference between Reverse Word Order and Reverse Each Word?',
        answer:
          'Reverse Word Order flips the sequence of words ("hello world" becomes "world hello"), while Reverse Each Word keeps word positions intact and flips letters inside each word ("olleh dlrow").',
      },
    ],
  },
  'remove-duplicate-lines': {
    instructions: [
      'Paste a list of items, emails, URLs, or log entries (one per line) into the input box.',
      'Toggle options such as Ignore Case, Trim Whitespace, Remove Empty Lines, or Sort Output A–Z.',
      'Review the summary bar showing Original Lines, Unique Lines kept, and Duplicates Removed.',
      'Click Copy Unique Lines or Download .txt to export your cleaned list.',
    ],
    faqs: [
      {
        id: 'rdl-1',
        question: 'Does removing duplicates preserve my original list order?',
        answer:
          'Yes. By default, the first occurrence of each line stays in its exact original position unless you enable Sort Output A–Z.',
      },
      {
        id: 'rdl-2',
        question: 'Why did two identical-looking lines both remain?',
        answer:
          'One line may have trailing spaces or different capitalization. Enable both Ignore Case and Trim Leading/Trailing Spaces to catch near-duplicates.',
      },
    ],
  },
  'text-sorter': {
    instructions: [
      'Paste lines of text, names, tasks, or numbered items into the left text area.',
      'Choose a sort mode: Alphabetical (A → Z or Z → A), Natural Numeric, Length (Shortest or Longest first), or Reverse Current Order.',
      'Optionally enable Case-Insensitive sorting, Trim Lines, Remove Empty Lines, or Deduplicate.',
      'Copy the sorted list with one click or download it as a plain .txt file.',
    ],
    faqs: [
      {
        id: 'ts-1',
        question: 'How does Natural Numeric sorting differ from standard alphabetical sorting?',
        answer:
          'Standard alphabetical sorting puts "Item 10" before "Item 2". Natural numeric sorting understands numbers inside strings so "Item 2" comes cleanly before "Item 10".',
      },
      {
        id: 'ts-2',
        question: 'Can I sort large lists cleanly in the browser?',
        answer:
          'Yes. Modern browser JavaScript sorts tens of thousands of lines in milliseconds locally without sending your text anywhere.',
      },
    ],
  },
  'extra-spaces-remover': {
    instructions: [
      'Paste text copied from PDFs, emails, spreadsheets, or websites into the editor.',
      'Select which whitespace cleanups to apply: collapse multiple spaces, trim line edges, convert tabs to spaces, remove empty lines, or collapse multiple blank lines.',
      'Check the exact count of characters removed in the summary bar.',
      'Click Copy Cleaned Text or Download .txt to use your tidy text right away.',
    ],
    faqs: [
      {
        id: 'esr-1',
        question: 'How do I keep paragraph breaks while removing extra blank lines?',
        answer:
          'Enable "Collapse Multiple Blank Lines" and leave "Remove All Empty Lines" unchecked. That keeps a single clean blank line between paragraphs.',
      },
      {
        id: 'esr-2',
        question: 'Does this remove non-breaking spaces copied from web pages?',
        answer:
          'Yes. Non-breaking spaces (NBSP) and repeated horizontal whitespace characters are normalized into standard single spaces when Collapse Multiple Spaces is active.',
      },
    ],
  },
  'discount-calculator': {
    instructions: [
      'Enter the Original Price of the item and select your preferred currency symbol.',
      'Enter the Primary Discount percentage (or click a quick preset like 15%, 25%, or 50%).',
      'Optionally add a Stacked Extra Discount (applied sequentially to the reduced price) and local Sales Tax percentage.',
      'Review the Final Price, Total Savings, Effective Combined Discount %, and copy the breakdown.',
    ],
    faqs: [
      {
        id: 'dc-1',
        question: 'How does a stacked extra discount work (e.g., 20% off + extra 10% off)?',
        answer:
          'Retail stacked discounts apply sequentially rather than adding together. Taking 20% off $100 gives $80, and taking an extra 10% off $80 gives $72—an effective combined discount of 28%, not 30%.',
      },
      {
        id: 'dc-2',
        question: 'Is sales tax calculated before or after the discount?',
        answer:
          'Sales tax is calculated on the discounted subtotal, matching standard retail checkout receipts.',
      },
    ],
  },
  'gst-calculator': {
    instructions: [
      'Choose Add GST (Exclusive → Inclusive) to add tax to a net price, or Remove GST (Inclusive → Exclusive) to extract tax from a total price.',
      'Enter the Base or Gross Amount and select your currency.',
      'Click a regional tax rate preset—such as Australia (10%), Canada GST (5%), UK VAT (20%), NZ (15%), or India (18%)—or type a custom tax rate.',
      'Review the Net Price, GST/VAT Tax Amount, and Gross Total, with optional CGST/SGST split view.',
    ],
    faqs: [
      {
        id: 'gst-1',
        question: 'How is GST extracted from a tax-inclusive price?',
        answer:
          'To find the pre-tax price from a GST-inclusive total, the tool uses the exact formula: Net Price = Total ÷ (1 + Rate / 100), and GST Amount = Total − Net Price. For example, at 10% GST, a $110 total contains $10.00 GST (not $11.00).',
      },
      {
        id: 'gst-2',
        question: 'Should I rely on this calculator for formal tax filings?',
        answer:
          'This tool provides accurate standard mathematical calculations for quotes and estimates, though invoices and tax returns should always follow local rounding rules and be verified with your accountant.',
      },
    ],
  },
  'loan-emi-calculator': {
    instructions: [
      'Enter your Loan Principal Amount and select your currency (USD, GBP, CAD, AUD, EUR, or INR).',
      'Set the Annual Interest Rate (%) and Loan Tenure in either Years or Months.',
      'Review your exact Monthly EMI, Total Interest Payable, Total Repayment Amount, and visual Principal vs. Interest ratio.',
      'Scroll down to inspect the Year-by-Year Amortization Schedule showing annual principal paid, interest paid, and remaining balance.',
    ],
    faqs: [
      {
        id: 'emi-1',
        question: 'What formula is used to compute the Monthly EMI?',
        answer:
          'Monthly EMI uses the standard reducing-balance amortization formula: EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where P is principal, r is monthly interest rate (annual rate ÷ 12 ÷ 100), and n is total monthly payments. For 0% interest loans, EMI is simply P ÷ n.',
      },
      {
        id: 'emi-2',
        question: 'Why does early loan repayment go mostly toward interest?',
        answer:
          'In reducing-balance loans, monthly interest is calculated on the remaining balance. Early in the schedule the balance is highest, so interest takes a larger share; over time, more of each fixed EMI pays down principal.',
      },
    ],
  },
  'tip-calculator': {
    instructions: [
      'Enter the Bill Amount before tip and choose your currency symbol.',
      'Select a preset tip percentage (10%, 15%, 18%, 20%, or 25%) or enter any custom tip percentage.',
      'Set the Number of People splitting the bill.',
      'Optionally toggle Round Per-Person Total Up to make cash or group transfers effortless, then copy the summary.',
    ],
    faqs: [
      {
        id: 'tip-1',
        question: 'How does rounding per person affect the effective tip percentage?',
        answer:
          'When Round Up is enabled, each person’s share rounds up to the next whole currency unit and the calculator transparently displays the updated total and effective tip percentage.',
      },
      {
        id: 'tip-2',
        question: 'Should I calculate tip on the pre-tax subtotal or after-tax total?',
        answer:
          'Etiquette varies by region, though many diners calculate tip on the pre-tax food and drink subtotal. Simply enter whichever bill subtotal you prefer.',
      },
    ],
  },
  'html-formatter': {
    instructions: [
      'Paste raw, minified, or unevenly indented HTML into the input editor, or click Load Sample.',
      'Choose your preferred indentation style (2 Spaces, 4 Spaces, or Tab) or switch to Minify HTML mode.',
      'Click Format HTML or Minify HTML to inspect the clean result and exact line/byte comparison.',
      'Copy the output to your clipboard or download it as a formatted .html file.',
    ],
    faqs: [
      {
        id: 'hf-1',
        question: 'Does the HTML Formatter execute scripts or render my pasted HTML?',
        answer:
          'Never. Formatting is performed purely by a text-based HTML tokenizer without inserting your markup into the DOM or running any scripts.',
      },
      {
        id: 'hf-2',
        question: 'Are void elements like <img>, <br>, and <meta> indented properly?',
        answer:
          'Yes. Standard HTML5 void elements, DOCTYPE declarations, comments, and inline <pre>/<script>/<style> blocks are recognized so indentation stays accurate.',
      },
    ],
  },
  'css-minifier': {
    instructions: [
      'Paste your CSS stylesheet into the input editor or load the built-in sample stylesheet.',
      'Optionally toggle Preserve Important Comments (/*! ... */) to retain license headers.',
      'Review the minified CSS output along with original bytes, minified bytes, and percentage saved.',
      'Click Copy Output or Download .min.css to use the compressed stylesheet in production.',
    ],
    faqs: [
      {
        id: 'cm-1',
        question: 'Will CSS minification break calc() expressions or quoted strings?',
        answer:
          'No. The minifier preserves spaces around + and − inside calc() functions and leaves content inside single- or double-quoted strings untouched.',
      },
      {
        id: 'cm-2',
        question: 'Can I keep license comments in minified CSS?',
        answer:
          'Yes. Keep "Preserve /*! ... */ license comments" enabled so copyright notices remain intact while all regular /* ... */ comments are stripped.',
      },
    ],
  },
  'javascript-minifier': {
    instructions: [
      'Paste JavaScript source code into the input editor or click Load Sample.',
      'Optionally choose whether to keep license comments (/*! ... */) and preserve line breaks for readability.',
      'Inspect the minified code and exact byte savings computed locally in your browser.',
      'Click Copy Output or Download .min.js to save the compressed script.',
    ],
    faqs: [
      {
        id: 'jm-1',
        question: 'Does this JavaScript minifier execute my code?',
        answer:
          'Never. It uses a safe client-side lexical tokenizer that strips comments and redundant whitespace without calling eval() or executing your script.',
      },
      {
        id: 'jm-2',
        question: 'Does it preserve strings, template literals, and regular expression literals?',
        answer:
          'Yes. Single-quoted strings, double-quoted strings, template literals, and regex patterns are tokenized and preserved verbatim so comments or spaces inside them are never corrupted.',
      },
    ],
  },
  'html-encoder-decoder': {
    instructions: [
      'Select Encode HTML (Plain Text → Entities) or Decode HTML (Entities → Plain Text) at the top.',
      'Paste your HTML snippet, attribute value, or entity-encoded string into the input box.',
      'When encoding, optionally enable Encode Non-ASCII Characters to convert Unicode symbols into numeric entities.',
      'Click Copy Output or Swap Input/Output to verify round-trip conversion.',
    ],
    faqs: [
      {
        id: 'hed-1',
        question: 'Is decoding HTML entities safe against XSS?',
        answer:
          'Yes. Decoding uses a pure lookup table and numeric code-point parser rather than assigning to innerHTML, so pasted scripts or event handlers can never execute in your browser.',
      },
      {
        id: 'hed-2',
        question: 'Which HTML entities are supported during decoding?',
        answer:
          'The decoder handles standard named entities (&lt;, &gt;, &amp;, &quot;, &apos;, &nbsp;, &copy;, &mdash;, etc.) as well as decimal (&#169;) and hexadecimal (&#x2605;) numeric character references.',
      },
    ],
  },
  'meta-tag-generator': {
    instructions: [
      'Enter your Page Title (aim for 50–60 characters) and Meta Description (aim for 120–160 characters).',
      'Provide your Canonical URL, Site Name, Robots directive (such as index, follow), and optional Author.',
      'Check the live Search Engine Snippet Preview to confirm your copy reads clearly.',
      'Click Copy HTML or Download to paste the escaped tags directly inside your HTML <head> section.',
    ],
    faqs: [
      {
        id: 'mtg-1',
        question: 'Why should every indexable page include a canonical link tag?',
        answer:
          'A canonical URL tells search engines which version of a URL is authoritative, preventing duplicate-content dilution from query parameters or trailing slashes.',
      },
      {
        id: 'mtg-2',
        question: 'Are quotes and angle brackets safely escaped in the generated HTML?',
        answer:
          'Yes. Special characters in your title and description are automatically escaped into valid HTML entities so your <meta> attributes never break markup.',
      },
    ],
  },
  'robots-txt-generator': {
    instructions: [
      'Start from a preset (Standard Website, Allow All, Block Staging, or Block AI Scrapers) or configure your own User-Agent blocks.',
      'Add Allow and Disallow paths (one per line) and an optional Crawl-delay in seconds.',
      'Enter one or more full XML Sitemap URLs (starting with https://).',
      'Click Copy or Download robots.txt and upload the file to your domain root (e.g., https://example.com/robots.txt).',
    ],
    faqs: [
      {
        id: 'rbt-1',
        question: 'Does blocking a URL in robots.txt keep private data secure?',
        answer:
          'No. robots.txt is publicly readable and only advises compliant crawlers. Always protect sensitive routes with real server-side authentication.',
      },
      {
        id: 'rbt-2',
        question: 'Where should I place the generated robots.txt file?',
        answer:
          'It must be served at the top-level root of your host (https://yourdomain.com/robots.txt), not inside a subfolder.',
      },
    ],
  },
  'xml-sitemap-generator': {
    instructions: [
      'Paste your website’s full canonical page URLs (one per line, starting with https:// or http://).',
      'Configure optional <lastmod> date, <changefreq>, and default <priority> values.',
      'Keep Remove Duplicate URLs enabled to ensure every entry in the sitemap is unique.',
      'Copy the generated XML or click Download XML to save sitemap.xml and submit it to Google Search Console or Bing Webmaster Tools.',
    ],
    faqs: [
      {
        id: 'xmls-1',
        question: 'Should I include non-canonical, redirected, or noindex URLs in my sitemap?',
        answer:
          'No. Sitemaps should list only live, indexable 200-OK canonical URLs so crawlers focus crawl budget on your best pages.',
      },
      {
        id: 'xmls-2',
        question: 'Are special URL characters like & escaped automatically?',
        answer:
          'Yes. Every <loc> entry is XML-escaped (&amp;, &apos;, etc.) to ensure strict sitemaps.org 0.9 schema validity.',
      },
    ],
  },
  'slug-generator': {
    instructions: [
      'Type or paste one or more article titles or product names (one per line for batch generation).',
      'Choose Hyphen (-) or Underscore (_) separator and optionally set a Maximum Length limit.',
      'Enable Remove Common Stop Words if you want shorter, keyword-focused slugs.',
      'Copy individual slugs or click Copy All Slugs to paste directly into your CMS.',
    ],
    faqs: [
      {
        id: 'slg-1',
        question: 'Are hyphens or underscores better for SEO URLs?',
        answer:
          'Google officially recommends hyphens (-) over underscores (_) because search engines treat hyphens as clear word separators.',
      },
      {
        id: 'slg-2',
        question: 'How are accented letters like é, ü, or ñ handled?',
        answer:
          'Unicode NFKD normalization strips diacritical marks cleanly so "Café & Crème Brûlée" becomes "cafe-and-creme-brulee".',
      },
    ],
  },
  'serp-snippet-preview': {
    instructions: [
      'Enter your target SEO Title Tag, Meta Description, Page URL, and Site Name.',
      'Monitor the live pixel-width progress bars—Google truncates based on pixel width (~580px for desktop titles), not solely character count.',
      'Toggle between Desktop and Mobile previews and optionally enter a target search query to see bolded keyword matches.',
      'Click Copy Title & Meta once both snippets fit cleanly without awkward truncation.',
    ],
    faqs: [
      {
        id: 'serp-1',
        question: 'Why does pixel width matter more than raw character count?',
        answer:
          'Wide letters like "W" and "M" occupy far more horizontal space than narrow letters like "i" and "l". A 58-character title in all caps can truncate earlier than a 62-character lowercase title.',
      },
      {
        id: 'serp-2',
        question: 'Does Google always display my exact meta description?',
        answer:
          'Search engines may rewrite snippets to match specific user queries, but well-written, concise meta descriptions within pixel limits are displayed far more consistently.',
      },
    ],
  },
  'open-graph-generator': {
    instructions: [
      'Select your og:type (website, article, product, or profile) and Twitter Card style.',
      'Fill in your og:title, og:description, canonical og:url, site name, and 1200×630 og:image URL.',
      'Inspect the live 1.91:1 social share card preview to check truncation and clarity.',
      'Click Copy Tags or Download to embed the Open Graph and Twitter tags in your HTML <head>.',
    ],
    faqs: [
      {
        id: 'og-1',
        question: 'What is the ideal image size for Open Graph social previews?',
        answer:
          'A 1200 × 630 pixel image (1.91:1 aspect ratio) displays crisply across LinkedIn, Facebook, X/Twitter, Slack, and Discord.',
      },
      {
        id: 'og-2',
        question: 'Must og:image be an absolute URL?',
        answer:
          'Yes. Social crawlers require a full absolute https:// URL for og:image; relative paths like /banner.png will usually fail to render.',
      },
    ],
  },
  'unit-converter': {
    instructions: [
      'Choose a measurement category (Length, Weight, Temperature, Speed, Area, or Digital Data).',
      'Enter your value and pick your Source and Target units from the dropdown menus.',
      'Click Swap to reverse the conversion direction instantly.',
      'Copy the converted value directly from the result card.',
    ],
    faqs: [
      {
        id: 'uc-1',
        question: 'Does the Unit Converter support both US Imperial and Metric standards?',
        answer:
          'Yes. It uses exact international SI conversion definitions (such as 1 inch = 25.4 mm and 1 pound = 0.45359237 kg) across US, UK, and metric units.',
      },
      {
        id: 'uc-2',
        question: 'Are conversions calculated offline in my browser?',
        answer:
          'Yes. Every formula executes instantly inside your browser with zero network latency.',
      },
    ],
  },
  'length-converter': {
    instructions: [
      'Type any non-negative length value into the input box or click a quick preset value.',
      'Select your From Unit and To Unit (Metric: mm, cm, m, km; Imperial: in, ft, yd, mi, nautical miles).',
      'Click Swap Units to invert the conversion or review the Equivalent Values grid for every length unit at once.',
      'Use Copy next to the primary output or any equivalent unit card.',
    ],
    faqs: [
      {
        id: 'len-1',
        question: 'How many kilometers are in one mile?',
        answer:
          'By international agreement (1959), 1 statute mile equals exactly 1.609344 kilometers, and 1 international nautical mile equals exactly 1.852 kilometers.',
      },
      {
        id: 'len-2',
        question: 'How exact are inch and foot conversions?',
        answer:
          '1 inch is defined as exactly 0.0254 meters (2.54 cm) and 1 foot as exactly 0.3048 meters—no rounded approximations are used.',
      },
    ],
  },
  'weight-converter': {
    instructions: [
      'Enter a weight or mass measurement in the input field.',
      'Pick your From and To units from mg, g, kg, metric tonnes, oz, lb, UK stones, US short tons, or UK long tons.',
      'Inspect the primary converted result and simultaneous equivalents across all 9 mass units.',
      'Click Copy on any result card or Reset to return to default units.',
    ],
    faqs: [
      {
        id: 'wt-1',
        question: 'What is the difference between a US ton, UK ton, and Metric tonne?',
        answer:
          'A US short ton is 2,000 lb (907.185 kg), a UK long ton is 2,240 lb (1,016.047 kg), and a metric tonne is exactly 1,000 kg (2,204.623 lb).',
      },
      {
        id: 'wt-2',
        question: 'How many pounds are in a UK stone?',
        answer:
          'One British stone equals exactly 14 pounds, or 6.35029318 kilograms.',
      },
    ],
  },
  'temperature-converter': {
    instructions: [
      'Enter a temperature value (negative numbers are supported down to absolute zero).',
      'Select your input and output scales from Celsius (°C), Fahrenheit (°F), Kelvin (K), or Rankine (°R).',
      'Review the exact thermodynamic formula shown beneath the controls and compare all 4 scales at once.',
      'Click Copy to grab any converted temperature reading.',
    ],
    faqs: [
      {
        id: 'tmp-1',
        question: 'Why does the converter reject temperatures below -273.15 °C?',
        answer:
          '-273.15 °C (-459.67 °F or 0 K) is absolute zero—the theoretical lowest possible thermodynamic temperature.',
      },
      {
        id: 'tmp-2',
        question: 'At what temperature are Celsius and Fahrenheit equal?',
        answer:
          'Both scales meet at exactly -40° (-40 °C = -40 °F). Click the -40 quick preset button to verify!',
      },
    ],
  },
  'speed-converter': {
    instructions: [
      'Enter a speed value and select your source and target units (m/s, km/h, mph, knots, ft/s, or Mach).',
      'Click Swap Units to flip directions quickly or click a preset value such as 65 or 100.',
      'Compare all 6 speed units simultaneously in the reference grid below.',
      'Click Copy on any converted speed.',
    ],
    faqs: [
      {
        id: 'spd-1',
        question: 'What speed of sound is used for Mach conversions?',
        answer:
          'Mach 1 is referenced at standard sea-level dry air (15 °C), equal to 340.29 m/s (1,225.04 km/h or 761.21 mph).',
      },
      {
        id: 'spd-2',
        question: 'What is a knot in km/h and mph?',
        answer:
          'One knot is exactly 1 nautical mile per hour: 1.852 km/h or approximately 1.15078 mph.',
      },
    ],
  },
  'data-storage-converter': {
    instructions: [
      'Enter a digital storage capacity and pick your From and To units.',
      'Compare Decimal SI units (KB, MB, GB, TB, PB using powers of 1,000) directly against Binary IEC units (KiB, MiB, GiB, TiB using powers of 1,024).',
      'Use the Equivalent Values grid to view bits, bytes, decimal, and binary sizes side by side.',
      'Click Copy next to any converted value.',
    ],
    faqs: [
      {
        id: 'dsc-1',
        question: 'Why does a 512 GB SSD appear as ~476.8 GiB in my operating system?',
        answer:
          'Drive manufacturers label capacity using decimal SI gigabytes (1 GB = 1,000³ bytes), whereas Windows reports binary gibibytes (1 GiB = 1,024³ bytes). 512 GB equals 476.84 GiB.',
      },
      {
        id: 'dsc-2',
        question: 'How many bits are in one byte?',
        answer:
          'There are 8 bits in 1 byte, so 1 Megabyte (MB) equals 8 Megabits (Mb).',
      },
    ],
  },
  'number-base-converter': {
    instructions: [
      'Enter any whole integer (positive or negative) and choose its Input Base (Binary, Octal, Decimal, Hexadecimal, Base 32, or Base 36).',
      'Optionally set a Custom Target Base anywhere from 2 to 36.',
      'Toggle Group Digits with Spaces to make long binary or hex values easier to read.',
      'Click Copy on any output base card.',
    ],
    faqs: [
      {
        id: 'nbc-1',
        question: 'Can this tool accurately convert 64-bit or 128-bit integers?',
        answer:
          'Yes. It uses native JavaScript BigInt arithmetic rather than 53-bit floating-point numbers, so huge cryptographic or 128-bit integers convert with zero precision loss.',
      },
      {
        id: 'nbc-2',
        question: 'Are prefixes like 0x or 0b accepted in the input?',
        answer:
          'Yes. Optional 0x (hex), 0b (binary), and 0o (octal) prefixes as well as underscores/spaces are stripped cleanly during parsing.',
      },
    ],
  },
  'binary-to-text-converter': {
    instructions: [
      'Choose Binary → Text to decode 8-bit binary bytes, or Text → Binary to encode UTF-8 text.',
      'Paste space-separated or continuous 8-bit binary (or plain text) into the left box.',
      'Use Swap to reverse-test your output, or toggle Space Between Bytes when encoding.',
      'Click Copy or Download to export the converted text or binary stream.',
    ],
    faqs: [
      {
        id: 'b2t-1',
        question: 'Does Binary to Text support emojis and non-English characters?',
        answer:
          'Yes. It uses browser-native UTF-8 TextEncoder and TextDecoder APIs, handling multi-byte international scripts and emojis accurately.',
      },
      {
        id: 'b2t-2',
        question: 'Why did my binary input show a validation error?',
        answer:
          'Binary strings may only contain 0s, 1s, optional 0b prefixes, and spaces/commas separating groups of up to 8 bits.',
      },
    ],
  },
  'roman-numeral-converter': {
    instructions: [
      'Select Number → Roman or Roman → Number at the top of the workspace.',
      'Enter an integer between 1 and 3,999 (or a valid Roman numeral from I to MMMCMXCIX).',
      'Review the instant converted output and the Symbol Breakdown showing each additive and subtractive pair.',
      'Click Copy to copy the result or Swap to reverse the conversion.',
    ],
    faqs: [
      {
        id: 'rom-1',
        question: 'Why does the converter reject numerals like "IIII" or "IC"?',
        answer:
          'Standard canonical Roman notation allows subtractive notation only for IV (4), IX (9), XL (40), XC (90), CD (400), and CM (900). The tool flags non-canonical forms and suggests the standard spelling.',
      },
      {
        id: 'rom-2',
        question: 'Why is the standard range 1 to 3,999?',
        answer:
          'Traditional ASCII Roman numerals repeat M up to three times (MMM = 3,000), making 3,999 (MMMCMXCIX) the highest standard value without overline notation.',
      },
    ],
  },
  'date-difference-calculator': {
    instructions: [
      'Select your Start Date and End Date using the calendar inputs.',
      'Optionally check Include End Date (+1 day) for inclusive booking, billing, or contract spans.',
      'Read the exact Years, Months, and Days breakdown alongside total days, weeks, weekdays, weekend days, hours, and minutes.',
      'Click Copy Summary to copy the formatted duration text.',
    ],
    faqs: [
      {
        id: 'dd-1',
        question: 'Does Daylight Saving Time ever cause an off-by-one day error?',
        answer:
          'No. All calendar calculations run on UTC midnight timestamps so spring-forward and fall-back clock changes never skew day counts.',
      },
      {
        id: 'dd-2',
        question: 'What happens if the End Date is earlier than the Start Date?',
        answer:
          'The calculator automatically computes the positive absolute span between the two dates and notes that the dates are reversed.',
      },
    ],
  },
  'days-between-dates': {
    instructions: [
      'Pick a From Date and To Date, or use quick jump buttons (+7d, +30d, +90d, +180d, +365d).',
      'Optionally enable Include End Date if both boundary dates count (such as hotel stays or sprint lengths).',
      'Review Total Calendar Days, Business Days (Mon–Fri), Weekend Days (Sat–Sun), and Weeks + Remainder.',
      'Click Copy to paste the day count into emails or schedules.',
    ],
    faqs: [
      {
        id: 'dbd-1',
        question: 'Do Business Days exclude public holidays?',
        answer:
          'Business Days count every Monday through Friday in the date range. Because public holidays vary by country and region, subtract local bank holidays as needed.',
      },
      {
        id: 'dbd-2',
        question: 'How fast is the weekday count for multi-decade date spans?',
        answer:
          'It uses an exact O(1) mathematical formula rather than looping day-by-day, so even century-long ranges calculate instantaneously.',
      },
    ],
  },
  'countdown-calculator': {
    instructions: [
      'Enter an optional Event Name and choose your Target Date & Time, or pick a quick preset (+24 Hours, +7 Days, +30 Days, Next New Year).',
      'Watch the live ticking breakdown update every second for Days, Hours, Minutes, and Seconds.',
      'If you enter a past date, the timer automatically switches to Time Elapsed Since that moment.',
      'Click Copy Countdown to share the current time remaining.',
    ],
    faqs: [
      {
        id: 'cd-1',
        question: 'Which time zone does the Countdown Calculator use?',
        answer:
          'It uses your browser’s local system clock and time zone automatically so the countdown matches your wall clock.',
      },
      {
        id: 'cd-2',
        question: 'Can I measure how long ago a past milestone happened?',
        answer:
          'Yes. Selecting any date in the past automatically displays exact days, hours, minutes, and seconds elapsed since that date.',
      },
    ],
  },
  'time-duration-calculator': {
    instructions: [
      'Use Time Between Start & End to compute work shifts or elapsed times, optionally subtracting unpaid break minutes or crossing midnight.',
      'Switch to Add / Subtract Durations to sum or subtract multiple HH:MM:SS rows (great for video runtimes, flights, or logs).',
      'Check Total Duration (HH:MM:SS), Decimal Hours (ready for payroll/timesheets), and Total Minutes.',
      'Click Copy to grab the formatted result.',
    ],
    faqs: [
      {
        id: 'td-1',
        question: 'What are Decimal Hours used for?',
        answer:
          'Payroll and billing systems often require fractional hours (for example, 7 hours 30 minutes = 7.50 hrs) instead of HH:MM notation.',
      },
      {
        id: 'td-2',
        question: 'How do overnight shifts (e.g., 22:00 to 06:00) work?',
        answer:
          'Whenever the End Time is earlier than the Start Time, the calculator automatically treats it as crossing midnight into the next day.',
      },
    ],
  },
  'unix-timestamp-converter': {
    instructions: [
      'View the live ticking Current Unix Epoch clock at the top and pause or copy it anytime.',
      'Paste a 10-digit (seconds) or 13-digit (milliseconds) timestamp on the left to convert it to ISO 8601, UTC, Local Time, and relative time.',
      'Select any local date and time on the right to get its exact Unix Seconds and Milliseconds.',
      'Click Sync to Now to reset both panels to the current moment.',
    ],
    faqs: [
      {
        id: 'unix-1',
        question: 'How does the tool tell seconds apart from milliseconds?',
        answer:
          'Timestamps with an absolute value above 100 billion (13-digit JS timestamps) are automatically interpreted as milliseconds; smaller values are treated as standard 10-digit Unix seconds.',
      },
      {
        id: 'unix-2',
        question: 'Is Unix Epoch time affected by time zones or Daylight Saving Time?',
        answer:
          'No. Unix time always counts seconds elapsed since January 1, 1970 00:00:00 UTC regardless of local time zone.',
      },
    ],
  },
  'time-zone-converter': {
    instructions: [
      'Pick your Source Time Zone, Date, and Wall-Clock Time at the top.',
      'Click city pills to add or remove any of the 17 major global IANA time zones (US, Canada, UK, Europe, Asia, Australia, NZ, UTC).',
      'Check the Work Hours badge (9 AM – 5 PM local) on each city card to spot overlapping meeting slots quickly.',
      'Toggle 24-hour format if preferred and click Copy All Times to paste the full schedule into an invite.',
    ],
    faqs: [
      {
        id: 'tz-1',
        question: 'Does this converter handle Daylight Saving Time (DST) automatically?',
        answer:
          'Yes. It uses your browser’s built-in IANA Intl.DateTimeFormat rules for the exact date you select, so winter (EST/GMT/AEDT) and summer (EDT/BST/AEST) offsets stay accurate.',
      },
      {
        id: 'tz-2',
        question: 'Why does the date sometimes shift by one day across cities?',
        answer:
          'Because cities like Sydney, Tokyo, and Auckland are 10 to 19 hours ahead of North America, an afternoon meeting in New York takes place the next morning in Australia.',
      },
    ],
  },
  'color-converter-contrast': {
    instructions: [
      'Pick or enter Foreground and Background HEX colors to inspect their live WCAG 2.1 contrast ratio.',
      'Review synchronized HEX, RGB, and HSL values for your active color.',
      'Verify pass/fail indicators for WCAG AA Normal Text (4.5:1), AA Large Text (3:1), and AAA Enhanced (7:1).',
      'Copy any color code directly into your CSS or design system.',
    ],
    faqs: [
      {
        id: 'ccc-1',
        question: 'What contrast ratio is required for WCAG AA compliance?',
        answer:
          'WCAG 2.1 Level AA requires at least 4.5:1 for normal body text and 3.0:1 for large text (18pt regular or 14pt bold) and UI components.',
      },
      {
        id: 'ccc-2',
        question: 'How is contrast ratio calculated?',
        answer:
          'Using the W3C relative luminance formula: (L1 + 0.05) / (L2 + 0.05), where L1 is the lighter color’s sRGB luminance and L2 is the darker color’s luminance.',
      },
    ],
  },
  'color-picker': {
    instructions: [
      'Click Pick Color to open your device color picker, type a HEX code, or fine-tune Hue, Saturation, and Lightness sliders.',
      'Inspect live WCAG contrast ratios against white and dark slate directly on the preview banner.',
      'Copy formatted HEX, RGB, HSL, or CMYK values with one click.',
      'Click any swatch in the 100–900 Tints & Shades scale below to copy its HEX code immediately.',
    ],
    faqs: [
      {
        id: 'cpk-1',
        question: 'When should I use HSL instead of HEX or RGB in CSS?',
        answer:
          'HSL (Hue, Saturation, Lightness) makes creating consistent hover states, dark-mode surfaces, and accessible color scales much easier because you can adjust lightness independently.',
      },
      {
        id: 'cpk-2',
        question: 'Is the CMYK output exact for commercial offset printing?',
        answer:
          'Standard mathematical RGB-to-CMYK conversion provides a close screen-to-print reference, though commercial print jobs should always be proofed against your printer’s ICC color profile.',
      },
    ],
  },
  'hex-to-rgb-converter': {
    instructions: [
      'Enter any 3, 4, 6, or 8-digit HEX code (with or without the leading #) or pick a color visually.',
      'Inspect the separated Red, Green, Blue (0–255), and Alpha (%) channel readouts.',
      'Copy CSS rgb(), rgba(), modern space-separated CSS syntax, hsl(), or normalized 0–1 WebGL shader floats.',
      'Click any quick example swatch or Reset to test additional colors.',
    ],
    faqs: [
      {
        id: 'h2r-1',
        question: 'How do 8-digit HEX colors (#RRGGBBAA) represent transparency?',
        answer:
          'The last two hex digits represent the alpha channel from 00 (0% opaque / fully transparent) to FF (100% opaque). For example, 80 equals roughly 50% opacity.',
      },
      {
        id: 'h2r-2',
        question: 'How do 3-digit shorthand HEX codes like #F90 expand?',
        answer:
          'Each shorthand digit doubles itself: #F90 expands to #FF9900 (rgb(255, 153, 0)).',
      },
    ],
  },
  'rgb-to-hex-converter': {
    instructions: [
      'Drag the Red, Green, Blue (0–255), and Alpha (%) sliders or type exact numbers.',
      'Alternatively, paste a full CSS string like rgba(59, 130, 246, 0.85) to parse all channels automatically.',
      'Toggle Uppercase or Lowercase HEX output to match your team’s code style.',
      'Click Copy next to the 6-digit #RRGGBB, 8-digit #RRGGBBAA, CSS, or HSL output.',
    ],
    faqs: [
      {
        id: 'r2h-1',
        question: 'Why does each RGB channel run from 0 to 255?',
        answer:
          'Each channel uses 8 bits (2⁸ = 256 levels), represented cleanly by two hexadecimal digits from 00 (0) to FF (255).',
      },
      {
        id: 'r2h-2',
        question: 'Are 8-digit HEX codes supported in modern browsers?',
        answer:
          'Yes. All modern versions of Chrome, Safari, Firefox, and Edge fully support #RRGGBBAA and #RGBA hex alpha notation.',
      },
    ],
  },
  'gradient-generator': {
    instructions: [
      'Choose Linear, Radial, or Conic gradient type and adjust the angle slider or degree presets.',
      'Customize color stops by changing each stop’s color and percentage position (add up to 6 stops).',
      'Click any Curated Preset for instant inspiration.',
      'Copy the cross-browser CSS background rule or download it as a .css file.',
    ],
    faqs: [
      {
        id: 'grd-1',
        question: 'Why does the exported CSS include two background lines?',
        answer:
          'The first line provides a solid fallback color for very old browsers or email clients, and the second line applies the modern CSS gradient.',
      },
      {
        id: 'grd-2',
        question: 'What is the difference between Linear, Radial, and Conic gradients?',
        answer:
          'Linear transitions along a straight angle, Radial radiates outward from a center point, and Conic sweeps colors around a center point like a color wheel.',
      },
    ],
  },
  'color-palette-generator': {
    instructions: [
      'Pick a Base Color or click New Random Seed to explore fresh color directions.',
      'Switch between 6 color harmony rules: Analogous, Complementary, Triadic, Split-Complementary, Tetradic, and Monochromatic.',
      'Click the Lock icon on any swatch you love so it stays fixed while generating new variations around it.',
      'Copy individual HEX codes or export the full palette as CSS Custom Properties or JSON.',
    ],
    faqs: [
      {
        id: 'cpg-1',
        question: 'What does the WCAG badge on each swatch indicate?',
        answer:
          'It shows the exact contrast ratio between that swatch color and the optimal foreground text color (white or dark slate) so you can judge readability immediately.',
      },
      {
        id: 'cpg-2',
        question: 'How does swatch locking work?',
        answer:
          'Locking a swatch pins its exact HEX value in that slot while unlocked slots update whenever you pick a new seed color or harmony mode.',
      },
    ],
  },
  'file-hash-base64': {
    instructions: [
      'Drop or select any local file to inspect its size, MIME type, cryptographic checksums, and Base64 Data URI.',
      'Review locally computed SHA-256 and SHA-1 hashes powered by your browser’s Web Crypto API.',
      'Copy a checksum to verify file integrity against a published download hash.',
      'Clear the workspace anytime—files are never uploaded.',
    ],
    faqs: [
      {
        id: 'fhb-1',
        question: 'Why verify a file’s SHA-256 hash?',
        answer:
          'Comparing a local SHA-256 checksum against the publisher’s official hash confirms that a downloaded archive or installer was not corrupted or tampered with.',
      },
      {
        id: 'fhb-2',
        question: 'Does hashing a large file upload it to the internet?',
        answer:
          'No. Hashing runs directly on your CPU via window.crypto.subtle.digest() with zero network transfer.',
      },
    ],
  },
  'file-size-converter': {
    instructions: [
      'Enter a file size value and pick your From and To units (Bytes, Decimal KB–TB, or Binary KiB–TiB).',
      'Review the Estimated File Transfer Times card showing theoretical transfer durations from 10 Mbps DSL to 10 Gbps Ethernet.',
      'Scan the Equivalent Values grid to compare decimal and binary byte sizes side by side.',
      'Click Copy next to any converted size.',
    ],
    faqs: [
      {
        id: 'fsc-1',
        question: 'Why are transfer speeds measured in Mbps while file sizes are in MB?',
        answer:
          'Network bandwidth is measured in megabits per second (Mbps, lowercase b), whereas file sizes use megabytes (MB, uppercase B). Since 1 byte = 8 bits, a 100 Mbps connection transfers at most 12.5 MB/s.',
      },
      {
        id: 'fsc-2',
        question: 'Why is real-world download time slightly slower than theoretical line speed?',
        answer:
          'Protocol overhead (TCP/TLS headers), Wi-Fi interference, and remote server throttling typically reduce real throughput by 5–15% compared to raw line rate.',
      },
    ],
  },
  'file-extension-checker': {
    instructions: [
      'Type any filename or extension (such as invoice.pdf, .webp, or backup.tar.gz) to look up its format name, category, MIME type, and risk profile.',
      'Or drop any local file into the inspection box—only the first 16 header bytes are read locally to verify its true binary magic-byte signature.',
      'Check for any Extension Mismatch alert if a file’s contents disagree with its filename extension.',
      'Click Copy Report to share the inspection summary.',
    ],
    faqs: [
      {
        id: 'fec-1',
        question: 'How does magic-byte verification detect renamed files?',
        answer:
          'Most binary formats begin with a fixed signature (for instance, PNG files start with 89 50 4E 47 and PDFs start with %PDF). Reading the first 16 bytes reveals the true format even if someone renamed .png to .jpg.',
      },
      {
        id: 'fec-2',
        question: 'Is my dropped file uploaded or executed?',
        answer:
          'Never. Only file.slice(0, 16) is read in browser memory—the file is neither uploaded nor opened.',
      },
    ],
  },
  'csv-to-json': {
    instructions: [
      'Paste CSV/TSV text into the left editor or click Import .csv to load a local spreadsheet file.',
      'Leave Delimiter on Auto-Detect (supports comma, semicolon, tab, and pipe) or pick a delimiter manually.',
      'Toggle First Row is Header, Parse Numbers & Booleans, and Pretty Print to match your desired JSON schema.',
      'Click Copy JSON or Download .json to save your structured output.',
    ],
    faqs: [
      {
        id: 'c2j-1',
        question: 'Does the parser handle commas and quotes inside CSV fields?',
        answer:
          'Yes. It implements full RFC 4180 parsing so quoted values containing commas, escaped double quotes (""), and embedded line breaks convert cleanly.',
      },
      {
        id: 'c2j-2',
        question: 'What happens if I disable "Parse numbers & booleans"?',
        answer:
          'Every cell remains a JSON string—useful for ZIP codes, phone numbers, or IDs with leading zeros like "00421".',
      },
    ],
  },
  'json-to-csv': {
    instructions: [
      'Paste a JSON array of objects (or import a local .json file) into the left panel.',
      'Select your preferred delimiter (Comma, Semicolon, or Tab) and keep Flatten Nested Objects enabled to turn nested properties into dot-notation columns.',
      'Verify the parsed rows in the live Table Preview below the editors.',
      'Click Copy CSV or Download .csv (saved with UTF-8 BOM so international characters open cleanly in Microsoft Excel).',
    ],
    faqs: [
      {
        id: 'j2c-1',
        question: 'How are nested JSON objects handled in CSV columns?',
        answer:
          'With Flatten Nested Objects enabled, nested keys such as {"location": {"city": "Austin"}} become clean flat columns like location.city.',
      },
      {
        id: 'j2c-2',
        question: 'Why does the downloaded .csv include a UTF-8 BOM?',
        answer:
          'Microsoft Excel sometimes misreads accented characters or currency symbols in plain UTF-8 CSVs; prepending a UTF-8 Byte Order Mark ensures Excel opens them properly.',
      },
    ],
  },
  'text-to-pdf': {
    instructions: [
      'Type or paste your notes into the text box, or click Import .txt to load a local plain-text or Markdown file.',
      'Configure an optional Document Title, Paper Size (A4 or US Letter), Font Family (Helvetica, Times Roman, or Courier), and Font Size.',
      'Toggle Add Centered Page Numbers for multi-page reports.',
      'Click Generate & Download PDF to build and save the PDF completely locally using pdf-lib.',
    ],
    faqs: [
      {
        id: 't2p-1',
        question: 'Does Text to PDF automatically wrap long lines and create new pages?',
        answer:
          'Yes. Every paragraph is measured against the exact font width and page margins so lines wrap cleanly and spill seamlessly onto additional pages.',
      },
      {
        id: 't2p-2',
        question: 'Are any watermarks added to generated PDFs?',
        answer:
          'Never. Your generated PDF contains only your title, text, and optional page numbers—100% watermark-free and built offline in your browser.',
      },
    ],
  },
};

export function getToolGuide(tool: ToolDefinition): ToolGuideContent {
  if (TOOL_GUIDES[tool.slug]) {
    return TOOL_GUIDES[tool.slug];
  }

  return {
    instructions: [
      `Open the ${tool.name} workspace and enter or select your input data.`,
      'Adjust any available formatting, unit, or output options to match your workflow.',
      'Review the instant live preview and validation feedback directly in your browser.',
      'Copy or download the finished result—no account, subscription, or watermark required.',
    ],
    faqs: [
      {
        id: `${tool.id}-faq-1`,
        question: `Is ${tool.name} free to use without creating an account?`,
        answer: `Yes. ${tool.name} is 100% free on DevNovaTools with no login, registration, or daily usage limits.`,
      },
      {
        id: `${tool.id}-faq-2`,
        question: `Does ${tool.name} upload my files or inputs to external servers?`,
        answer:
          'No. DevNovaTools processes inputs locally inside your web browser so your data remains private on your device.',
      },
    ],
  };
}
