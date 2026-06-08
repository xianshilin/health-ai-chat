const fs = require('fs').promises;
const mammoth = require('mammoth');
const XLSX = require('xlsx');
const path = require('path');

async function readFileContent(filePath, mimeType, originalName) {
  try {
    const ext = path.extname(originalName).toLowerCase();
    
    console.log('读取文件:', { filePath, mimeType, originalName, ext });

    if (ext === '.docx') {
      return await readDocx(filePath);
    } else if (ext === '.pdf') {
      return await readPdf(filePath);
    } else if (ext === '.xlsx' || ext === '.xls') {
      return await readExcel(filePath);
    } else if (ext === '.txt' || ext === '.md' || ext === '.json' || ext === '.csv') {
      return await readText(filePath);
    } else {
      return {
        success: false,
        message: `不支持的文件格式: ${ext}`,
        content: ''
      };
    }
  } catch (error) {
    console.error('读取文件内容失败:', error);
    return {
      success: false,
      message: `读取文件失败: ${error.message}`,
      content: ''
    };
  }
}

async function readDocx(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    const content = result.value;
    
    return {
      success: true,
      message: 'DOCX文件读取成功',
      content: content,
      fileType: 'docx'
    };
  } catch (error) {
    console.error('读取DOCX文件失败:', error);
    return {
      success: false,
      message: `读取DOCX文件失败: ${error.message}`,
      content: ''
    };
  }
}

async function readPdf(filePath) {
  try {
    const pdfParse = require('pdf-parse');
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    
    return {
      success: true,
      message: 'PDF文件读取成功',
      content: data.text,
      fileType: 'pdf'
    };
  } catch (error) {
    console.error('读取PDF文件失败:', error);
    return {
      success: false,
      message: `读取PDF文件失败: ${error.message}`,
      content: ''
    };
  }
}

async function readExcel(filePath) {
  try {
    const workbook = XLSX.readFile(filePath);
    let content = '';
    
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);
      
      if (json.length > 0) {
        content += `\n--- ${sheetName} ---\n`;
        content += JSON.stringify(json, null, 2);
      }
    }
    
    return {
      success: true,
      message: 'Excel文件读取成功',
      content: content,
      fileType: 'excel'
    };
  } catch (error) {
    console.error('读取Excel文件失败:', error);
    return {
      success: false,
      message: `读取Excel文件失败: ${error.message}`,
      content: ''
    };
  }
}

async function readText(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    
    return {
      success: true,
      message: '文本文件读取成功',
      content: content,
      fileType: 'text'
    };
  } catch (error) {
    console.error('读取文本文件失败:', error);
    return {
      success: false,
      message: `读取文本文件失败: ${error.message}`,
      content: ''
    };
  }
}

module.exports = {
  readFileContent
};
