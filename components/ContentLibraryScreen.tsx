import React, { useState, useMemo, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Modal,
  Linking,
  ActivityIndicator,
  Dimensions,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { Asset } from 'expo-asset';
import DropdownPicker from './DropdownPicker';

interface ContentItem {
  _id: string;
  id: string;
  rfiName: string;
  rfiTemplateDescription: string;
  contentLibrary: string;
  project: string;
  files: {
    originalName: string;
    filename: string;
  };
  data: Array<{
    id: string;
    domain: string;
    department: string;
    searchedCategory: string;
    contentLibrary: string;
    project: string;
    agents: string[];
    startDate: string;
    completionDate: string;
  }>;
  createdAt: string;
  updatedAt: string;
  assignedRFI: {
    assignedTo: string;
    name: string;
    type: string;
    rfiName: string;
    status: string;
  };
}

interface ContentLibraryScreenProps {
  onNavigateToChat?: (query: string) => void;
}

// API Configuration
// For mobile development, we need to use the host machine's IP address
const getApiBaseUrl = () => {
  const HOST_IP = '192.168.1.102'; // Your actual IP address
  return `http://${HOST_IP}:3000`; // Same as web implementation
};

const API_BASE_URL = getApiBaseUrl();

const ContentLibraryScreen: React.FC<ContentLibraryScreenProps> = ({ onNavigateToChat }) => {
  // API and data states
  const [contentData, setContentData] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search and filter states
  const [searchValue, setSearchValue] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedContentLibrary, setSelectedContentLibrary] = useState('');
  const [selectedProject, setSelectedProject] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // PDF Viewer state
  const [pdfViewer, setPdfViewer] = useState({ isOpen: false, fileName: '', pdfUrl: '' });

  // Filter options from API data
  const filterOptions = useMemo(() => {
    const domains = [...new Set(contentData.map(item => item.data[0]?.domain).filter(Boolean))];
    const departments = [...new Set(contentData.map(item => item.data[0]?.department).filter(Boolean))];
    const categories = [...new Set(contentData.map(item => item.data[0]?.searchedCategory).filter(Boolean))];
    const contentLibraries = [...new Set(contentData.map(item => item.data[0]?.contentLibrary).filter(Boolean))];
    const projects = [...new Set(contentData.map(item => item.project).filter(Boolean))];

    return {
      domains,
      departments,
      categories,
      contentLibraries,
      projects
    };
  }, [contentData]);

  // API Functions
  const fetchContentData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching from:', `${API_BASE_URL}/content-library`);
      console.log('Full API URL:', `${API_BASE_URL}/content-library`);
      
      // Add timeout and better error handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      // Note: In a real mobile app, you'd need to handle authentication
      // For now, using the same endpoint as the web app
      const response = await fetch(`${API_BASE_URL}/content-library`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // TODO: Add authorization header when implementing auth
          // 'Authorization': `Bearer ${accessToken}`,
        },
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.log('Error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }
      
      const result = await response.json();
      console.log('API Response:', result);
      
      if (result.success && result.data) {
        console.log('Transforming data, original count:', result.data.length);
        
        // Transform API data to match expected format
        const transformedContent = result.data.map((content: any) => {
          // Extract content name from description (before the " - " separator if it exists)
          const contentName = content.description && content.description.includes(' - ') 
            ? content.description.split(' - ')[0] 
            : content.description || 'Untitled';
          
          // Extract actual description (after the " - " separator if it exists)
          const actualDescription = content.description && content.description.includes(' - ')
            ? content.description.split(' - ').slice(1).join(' - ')
            : '';

          const transformed = {
            _id: content._id,
            id: content._id,
            rfiName: contentName,
            rfiTemplateDescription: actualDescription || contentName,
            contentLibrary: content.library || 'N/A',
            project: content.project || 'N/A',
            files: {
              originalName: content.fileName || 'No file',
              filename: content.fileName || 'No file',
            },
            data: [{
              id: `data-${content._id}`,
              domain: content.domain || 'N/A',
              department: content.department || 'N/A',
              searchedCategory: content.category || 'N/A',
              contentLibrary: content.library || 'N/A',
              project: content.project || 'N/A',
              agents: [],
              startDate: content.createdAt,
              completionDate: content.updatedAt,
            }],
            createdAt: content.createdAt,
            updatedAt: content.updatedAt,
            assignedRFI: {
              assignedTo: "",
              name: "",
              type: "",
              rfiName: contentName,
              status: "",
            },
          };
          
          console.log('Transformed item:', transformed.rfiName);
          return transformed;
        });

        console.log('Setting content data, transformed count:', transformedContent.length);
        console.log('First item for debugging:', transformedContent[0]);
        setContentData(transformedContent);
      } else {
        console.log('API response missing success or data:', result);
        throw new Error(result.message || 'Failed to fetch content');
      }
    } catch (err) {
      console.error('Error fetching content:', err);
      console.error('Error type:', typeof err);
      console.error('Error name:', err instanceof Error ? err.name : 'Unknown');
      console.error('Error message:', err instanceof Error ? err.message : String(err));
      
      let errorMessage = 'Failed to fetch content';
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          errorMessage = 'Request timed out. Please check your connection.';
        } else if (err.message.includes('Network request failed')) {
          errorMessage = 'Network connection failed. Please check if the server is running and accessible.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
      // Fallback to empty array on error
      setContentData([]);
    } finally {
      setLoading(false);
    }
  };

  // Load content on component mount
  useEffect(() => {
    fetchContentData();
  }, []);

  // Filter and search logic
  const filteredData = useMemo(() => {
    console.log('Filtering data. contentData length:', contentData.length);
    console.log('Current filters:', { searchValue, selectedDomain, selectedDepartment, selectedCategory, selectedContentLibrary, selectedProject });
    
    const filtered = contentData.filter((item: ContentItem) => {
      // Search filter
      if (searchValue && !item.rfiName.toLowerCase().includes(searchValue.toLowerCase())) {
        return false;
      }
      
      // Domain filter
      if (selectedDomain && item.data[0]?.domain !== selectedDomain) {
        return false;
      }
      
      // Department filter
      if (selectedDepartment && item.data[0]?.department !== selectedDepartment) {
        return false;
      }
      
      // Category filter
      if (selectedCategory && item.data[0]?.searchedCategory !== selectedCategory) {
        return false;
      }
      
      // Content Library filter
      if (selectedContentLibrary && item.data[0]?.contentLibrary !== selectedContentLibrary) {
        return false;
      }
      
      // Project filter
      if (selectedProject && item.project !== selectedProject) {
        return false;
      }
      
      return true;
    });
    
    console.log('Filtered data length:', filtered.length);
    return filtered;
  }, [contentData, searchValue, selectedDomain, selectedDepartment, selectedCategory, 
      selectedContentLibrary, selectedProject]);

  // Pagination logic
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleSearch = () => {
    setCurrentPage(1);
    Alert.alert('Search', `Found ${filteredData.length} results`);
  };

  const handleReset = () => {
    setSearchValue('');
    setSelectedDomain('');
    setSelectedDepartment('');
    setSelectedCategory('');
    setSelectedContentLibrary('');
    setSelectedProject('');
    setCurrentPage(1);
    setShowAdvancedFilters(false);
  };

  const handleAskAI = (content: ContentItem) => {
    const query = `Tell me about ${content.rfiName} - ${content.rfiTemplateDescription.substring(0, 100)}...`;
    if (onNavigateToChat) {
      onNavigateToChat(query);
    } else {
      Alert.alert('Ask AI', `Opening AI chat for: ${content.rfiName}`);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchContentData();
    } catch (error) {
      console.error('Error during refresh:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleViewFile = (fileName: string) => {
    const pdfUrl = getDemoPdfUrl();
    setPdfViewer({
      isOpen: true,
      fileName: fileName || 'Document',
      pdfUrl: pdfUrl
    });
  };

  const closePdfViewer = () => {
    setPdfViewer({ isOpen: false, fileName: '', pdfUrl: '' });
  };

  const getDemoPdfUrl = () => {
    // Use external PDF that we know works
    const pdfUrl = 'https://www.pranav.works/self/resume.pdf';
    
    // Create HTML page with PDF.js viewer for the external PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>PDF Viewer</title>
          <style>
            body { margin: 0; padding: 0; overflow: hidden; }
            iframe { width: 100%; height: 100vh; border: none; }
          </style>
        </head>
        <body>
          <iframe src="https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(pdfUrl)}" 
                  width="100%" height="100%" frameborder="0">
          </iframe>
        </body>
      </html>
    `;
    
    return `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`;
  };


  const renderContentCard = (content: ContentItem) => (
    <View key={content.id} className="bg-white rounded-lg border border-gray-200 shadow-sm mb-4 p-4">
      {/* Header */}
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1 mr-3">
          <Text className="text-lg font-semibold text-gray-900 mb-1">
            {content.rfiName || 'N/A'}
          </Text>
        </View>
        
        {/* Ask AI Button */}
        <TouchableOpacity
          onPress={() => handleAskAI(content)}
          className="bg-primary-600 p-2 rounded-lg"
        >
          <Ionicons name="chatbubble-ellipses" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Description */}
      <Text className="text-gray-600 text-sm mb-4 leading-5">
        {content.rfiTemplateDescription || 'No description available'}
      </Text>

      {/* Details Grid */}
      <View className="space-y-3">
        {/* First Row */}
        <View className="flex-row">
          <View className="flex-1 mr-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">DOMAIN</Text>
            <Text className="text-sm text-gray-900">{content.data[0]?.domain || 'N/A'}</Text>
          </View>
          <View className="flex-1 ml-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">DEPARTMENT</Text>
            <Text className="text-sm text-gray-900">{content.data[0]?.department || 'N/A'}</Text>
          </View>
        </View>

        {/* Second Row */}
        <View className="flex-row">
          <View className="flex-1 mr-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">CATEGORY</Text>
            <Text className="text-sm text-gray-900">{content.data[0]?.searchedCategory || 'N/A'}</Text>
          </View>
          <View className="flex-1 ml-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">PROJECT</Text>
            <Text className="text-sm text-gray-900">{content.project || 'N/A'}</Text>
          </View>
        </View>

        {/* Third Row */}
        <View className="flex-row">
          <View className="flex-1 mr-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">CONTENT LIBRARY</Text>
            <Text className="text-sm text-gray-900">{content.data[0]?.contentLibrary || 'N/A'}</Text>
          </View>
          <View className="flex-1 ml-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">FILES</Text>
            {content.files?.originalName ? (
              <TouchableOpacity onPress={() => handleViewFile(content.files.originalName)}>
                <Text className="text-sm text-primary-600 underline">{content.files.originalName}</Text>
              </TouchableOpacity>
            ) : (
              <Text className="text-sm text-gray-400">No files</Text>
            )}
          </View>
        </View>

        {/* Fourth Row - Dates */}
        <View className="flex-row">
          <View className="flex-1 mr-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">CREATED TS</Text>
            <Text className="text-sm text-gray-900">{formatDate(content.createdAt)}</Text>
          </View>
          <View className="flex-1 ml-2">
            <Text className="text-xs font-medium text-gray-500 mb-1">UPDATED TS</Text>
            <Text className="text-sm text-gray-900">{formatDate(content.updatedAt)}</Text>
          </View>
        </View>
      </View>

    </View>
  );

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const handlePrevious = () => {
      setCurrentPage(Math.max(currentPage - 1, 1));
    };

    const handleNext = () => {
      setCurrentPage(Math.min(currentPage + 1, totalPages));
    };

    return (
      <View className="bg-white rounded-lg border border-gray-200 p-4 mt-4">
        <Text className="text-sm text-gray-600 text-center mb-4">
          Showing {((currentPage - 1) * itemsPerPage) + 1} to{' '}
          {Math.min(currentPage * itemsPerPage, filteredData.length)} of{' '}
          {filteredData.length} results
        </Text>

        <View className="flex-row items-center justify-center space-x-4">
          <TouchableOpacity
            onPress={handlePrevious}
            disabled={currentPage === 1}
            className={`p-2 rounded-lg border ${
              currentPage === 1 
                ? 'bg-gray-100 border-gray-200' 
                : 'bg-white border-primary-300'
            }`}
          >
            <Ionicons 
              name="chevron-back" 
              size={16} 
              color={currentPage === 1 ? '#9ca3af' : '#2563eb'} 
            />
          </TouchableOpacity>

          <Text className="text-primary-600 font-medium">{currentPage} of {totalPages}</Text>

          <TouchableOpacity
            onPress={handleNext}
            disabled={currentPage === totalPages}
            className={`p-2 rounded-lg border ${
              currentPage === totalPages 
                ? 'bg-gray-100 border-gray-200' 
                : 'bg-white border-primary-300'
            }`}
          >
            <Ionicons 
              name="chevron-forward" 
              size={16} 
              color={currentPage === totalPages ? '#9ca3af' : '#2563eb'} 
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />
      
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-4 py-4">
        <Text className="text-2xl font-bold text-gray-900">Content Library</Text>
        <Text className="text-sm text-gray-600 mt-1">
          {loading ? 'Loading...' : `${filteredData.length} content items available`}
        </Text>
      </View>

      <ScrollView 
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search Bar */}
        <View className="bg-white mx-4 mt-4 rounded-lg border border-gray-200 shadow-sm">
          <View className="flex-row items-center px-4 py-3">
            <Ionicons name="search" size={20} color="#6b7280" />
            <TextInput
              className="flex-1 ml-3 text-base text-gray-900"
              placeholder="Search content..."
              value={searchValue}
              onChangeText={setSearchValue}
              onSubmitEditing={handleSearch}
            />
            {searchValue.length > 0 && (
              <TouchableOpacity onPress={() => setSearchValue('')}>
                <Ionicons name="close-circle" size={20} color="#6b7280" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filters Section */}
        <View className="bg-white mx-4 mt-4 rounded-lg border border-gray-200 shadow-sm p-4">
          <Text className="text-base font-semibold text-gray-900 mb-4">Filters</Text>
          
          <View className="space-y-4">
            {/* Domain & Department */}
            <View className="flex-row gap-2">
              <View className="flex-1">
                <DropdownPicker
                  label="Domain"
                  value={selectedDomain}
                  onValueChange={setSelectedDomain}
                  items={[
                    { label: 'All Domains', value: '' },
                    ...filterOptions.domains.map(domain => ({ label: domain, value: domain }))
                  ]}
                  placeholder="Select Domain"
                />
              </View>
              <View className="flex-1">
                <DropdownPicker
                  label="Department"
                  value={selectedDepartment}
                  onValueChange={setSelectedDepartment}
                  items={[
                    { label: 'All Departments', value: '' },
                    ...filterOptions.departments.map(dept => ({ label: dept, value: dept }))
                  ]}
                  placeholder="Select Department"
                />
              </View>
            </View>

            {/* Category & Content Library */}
            <View className="flex-row gap-2 my-3">
              <View className="flex-1">
                <DropdownPicker
                  label="Category"
                  value={selectedCategory}
                  onValueChange={setSelectedCategory}
                  items={[
                    { label: 'All Categories', value: '' },
                    ...filterOptions.categories.map(cat => ({ label: cat, value: cat }))
                  ]}
                  placeholder="Select Category"
                />
              </View>
              <View className="flex-1">
                <DropdownPicker
                  label="Content Library"
                  value={selectedContentLibrary}
                  onValueChange={setSelectedContentLibrary}
                  items={[
                    { label: 'All Libraries', value: '' },
                    ...filterOptions.contentLibraries.map(lib => ({ label: lib, value: lib }))
                  ]}
                  placeholder="Select Library"
                />
              </View>
            </View>

            {/* Project */}
            <View>
              <DropdownPicker
                label="Project"
                value={selectedProject}
                onValueChange={setSelectedProject}
                items={[
                  { label: 'All Projects', value: '' },
                  ...filterOptions.projects.map(proj => ({ label: proj, value: proj }))
                ]}
                placeholder="Select Project"
                isProject={true}
              />
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2 mt-6">
            <TouchableOpacity
              onPress={handleSearch}
              className="flex-1 bg-primary-600 py-3 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons name="search" size={16} color="white" />
              <Text className="text-white font-medium ml-2">Search</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={handleReset}
              className="flex-1 border border-primary-600 py-3 rounded-lg flex-row items-center justify-center"
            >
              <Ionicons name="refresh" size={16} color="#2563eb" />
              <Text className="text-primary-600 font-medium ml-2">Reset</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content List */}
        <View className="mx-4 mt-4">
          {loading ? (
            <View className="bg-white rounded-lg p-8 items-center">
              <ActivityIndicator size="large" color="#2563eb" />
              <Text className="text-gray-600 mt-4">Loading content...</Text>
            </View>
          ) : error ? (
            <View className="bg-white rounded-lg p-8 items-center">
              <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
              <Text className="text-lg font-medium text-gray-900 mt-4">
                Error Loading Content
              </Text>
              <Text className="text-gray-600 text-center mt-2">
                {error}
              </Text>
              <TouchableOpacity
                onPress={fetchContentData}
                className="bg-primary-600 px-6 py-3 rounded-lg mt-4"
              >
                <Text className="text-white font-medium">Retry</Text>
              </TouchableOpacity>
            </View>
          ) : paginatedData.length > 0 ? (
            <>
              {paginatedData.map(renderContentCard)}
              {renderPagination()}
            </>
          ) : (
            <View className="bg-white rounded-lg p-8 items-center">
              <Ionicons name="document-outline" size={48} color="#9ca3af" />
              <Text className="text-lg font-medium text-gray-900 mt-4">
                No content found
              </Text>
              <Text className="text-gray-600 text-center mt-2">
                Try adjusting your search or filters to find what you're looking for.
              </Text>
              <TouchableOpacity
                onPress={handleReset}
                className="bg-primary-600 px-6 py-3 rounded-lg mt-4"
              >
                <Text className="text-white font-medium">Clear Filters</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Bottom spacing */}
        <View className="h-6" />
      </ScrollView>

      {/* PDF Viewer Modal */}
      <Modal
        visible={pdfViewer.isOpen}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <SafeAreaView className="flex-1 bg-white">
          <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
          
          {/* Header */}
          <View className="bg-white border-b border-gray-200 px-4 py-4 flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-lg font-semibold text-gray-900" numberOfLines={1}>
                {pdfViewer.fileName}
              </Text>
            </View>
            <TouchableOpacity
              onPress={closePdfViewer}
              className="p-2 rounded-full bg-gray-100 ml-4"
            >
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          {/* PDF Content using WebView */}
          <View className="flex-1">
            {pdfViewer.pdfUrl ? (
              <WebView
                source={{ uri: pdfViewer.pdfUrl }}
                style={{ flex: 1 }}
                startInLoadingState={true}
                renderLoading={() => (
                  <View className="flex-1 items-center justify-center bg-white">
                    <ActivityIndicator size="large" color="#2563eb" />
                    <Text className="text-gray-600 mt-4">Loading PDF...</Text>
                  </View>
                )}
                onError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.warn('WebView error: ', nativeEvent);
                  Alert.alert('Error', 'Failed to load PDF');
                }}
                onHttpError={(syntheticEvent) => {
                  const { nativeEvent } = syntheticEvent;
                  console.warn('WebView HTTP error: ', nativeEvent);
                }}
                scalesPageToFit={true}
                bounces={false}
                scrollEnabled={true}
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                allowFileAccess={true}
                allowFileAccessFromFileURLs={true}
                allowUniversalAccessFromFileURLs={true}
              />
            ) : (
              <View className="flex-1 items-center justify-center bg-white">
                <ActivityIndicator size="large" color="#2563eb" />
                <Text className="text-gray-600 mt-4">Loading PDF...</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default ContentLibraryScreen;