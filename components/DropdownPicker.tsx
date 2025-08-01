import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { truncateText } from '../utils/textUtils';

interface DropdownItem {
  label: string;
  value: string;
}

interface DropdownPickerProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  items: DropdownItem[];
  placeholder: string;
  isProject? : boolean
}

const DropdownPicker: React.FC<DropdownPickerProps> = ({ 
  label, 
  value, 
  onValueChange, 
  items, 
  placeholder,
  isProject = false 
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedItem = items.find(item => item.value === value);
  const rawDisplayText = selectedItem ? selectedItem.label : placeholder;
  
  // Truncate text if it's longer than 15 characters
  const displayText = rawDisplayText.length > 15 && !isProject ? 
    rawDisplayText.substring(0, 13) + '...' : 
    rawDisplayText;

  const handleSelect = (itemValue: string) => {
    onValueChange(itemValue);
    setIsOpen(false);
  };

  return (
    <View>
      <Text className="text-xs font-medium text-gray-500 mb-2">{label.toUpperCase()}</Text>
      
      <TouchableOpacity
        onPress={() => setIsOpen(true)}
        className="border border-gray-300 rounded-lg p-3 flex-row items-center justify-between bg-white"
      >
        <Text className={value ? "text-gray-900" : "text-gray-500"} numberOfLines={1}>
          {displayText}
        </Text>
        <Ionicons 
          name={isOpen ? "chevron-up" : "chevron-down"} 
          size={16} 
          color="#6b7280" 
        />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsOpen(false)}>
          <View className="flex-1 bg-black/50 justify-center items-center p-4">
            <TouchableWithoutFeedback>
              <View className="bg-white rounded-lg w-full max-w-sm max-h-96 shadow-xl">
                {/* Header */}
                <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
                  <Text className="text-lg font-semibold text-gray-900">Select {label}</Text>
                  <TouchableOpacity onPress={() => setIsOpen(false)}>
                    <Ionicons name="close" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {/* Options */}
                <ScrollView className="max-h-80">
                  {items.map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleSelect(item.value)}
                      className={`p-4 flex-row items-center justify-between ${
                        index < items.length - 1 ? 'border-b border-gray-100' : ''
                      }`}
                    >
                      <Text className={`text-base ${
                        value === item.value ? 'text-primary-600 font-medium' : 'text-gray-900'
                      }`}>
                        {item.label}
                      </Text>
                      {value === item.value && (
                        <Ionicons name="checkmark" size={20} color="#2563eb" />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

export default DropdownPicker;